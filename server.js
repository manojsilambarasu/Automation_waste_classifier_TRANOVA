const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');

const PORT = Number(process.env.PORT) || 3000;
const MAX_BODY_BYTES = 12 * 1024 * 1024;
const MAX_IMAGE_BYTES = 8 * 1024 * 1024;
const CATEGORIES = ['Organic', 'Plastic', 'Paper', 'Metal', 'Other'];
const MODEL = 'qwen/qwen3.8-27b';

function loadEnvFile() {
  const envPath = path.join(__dirname, '.env');
  if (!fs.existsSync(envPath)) return;

  for (const line of fs.readFileSync(envPath, 'utf8').split(/\r?\n/)) {
    const match = line.match(/^\s*([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*?)\s*$/);
    if (!match || match[1] in process.env) continue;
    let value = match[2];
    if ((value.startsWith('"') && value.endsWith('"')) ||
        (value.startsWith("'") && value.endsWith("'"))) {
      value = value.slice(1, -1);
    }
    process.env[match[1]] = value;
  }
}

function sendJson(response, status, body) {
  response.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8' });
  response.end(JSON.stringify(body));
}

function readJson(request, response) {
  return new Promise((resolve, reject) => {
    let body = '';
    let size = 0;
    request.on('data', chunk => {
      size += chunk.length;
      if (size > MAX_BODY_BYTES) {
        sendJson(response, 413, { error: 'Request is too large. Use an image smaller than 8 MB.' });
        request.destroy();
        reject(new Error('Request body too large'));
        return;
      }
      body += chunk.toString('utf8');
    });
    request.on('end', () => {
      try {
        resolve(JSON.parse(body));
      } catch {
        sendJson(response, 400, { error: 'Request body must be valid JSON.' });
        reject(new Error('Invalid JSON body'));
      }
    });
    request.on('error', reject);
  });
}

async function classify(request, response) {
  if (!process.env.GROQ_API_KEY) {
    return sendJson(response, 500, { error: 'GROQ_API_KEY is missing. Add it to .env and restart the server.' });
  }

  const body = await readJson(request, response);
  if (response.writableEnded) return;
  if (typeof body.imageDataUrl !== 'string') {
    return sendJson(response, 400, { error: 'An image is required.' });
  }

  const image = body.imageDataUrl.match(/^data:(image\/(?:jpeg|png|webp));base64,([A-Za-z0-9+/]+={0,2})$/);
  if (!image) {
    return sendJson(response, 400, { error: 'Image must be a base64-encoded JPG, PNG, or WEBP.' });
  }
  const imageBytes = Buffer.from(image[2], 'base64');
  if (imageBytes.length > MAX_IMAGE_BYTES) {
    return sendJson(response, 413, { error: 'Image is too large. Choose an image smaller than 8 MB.' });
  }

  let groqResponse;
  try {
    groqResponse = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${process.env.GROQ_API_KEY}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        model: MODEL,
        temperature: 0.7,
        top_p: 0.8,
        reasoning_effort: 'none',
        max_completion_tokens: 300,
        response_format: { type: 'json_object' },
        messages: [{
          role: 'user',
          content: [
            {
              type: 'text',
              text: `Classify the main visible waste item into exactly one category: ${CATEGORIES.join(', ')}. Return JSON only with category (exact category name), confidence (number from 0 to 100), and description (brief explanation). If unclear, use Other and a low confidence.`
            },
            { type: 'image_url', image_url: { url: body.imageDataUrl } }
          ]
        }]
      })
    });
  } catch {
    return sendJson(response, 502, { error: 'Could not connect to Groq. Check your internet connection and try again.' });
  }

  if (!groqResponse.ok) {
    console.error(`Groq API returned HTTP ${groqResponse.status}.`);
    if (groqResponse.status === 404) {
      return sendJson(response, 502, { error: `Groq could not find model "${MODEL}". Check the current model ID in Groq's model list.` });
    }
    return sendJson(response, 502, {
      error: `Groq request failed (HTTP ${groqResponse.status}). Check your API key, model access, and quota.`
    });
  }

  let completion;
  try {
    completion = await groqResponse.json();
  } catch {
    return sendJson(response, 502, { error: 'Groq returned an unreadable response.' });
  }
  const content = completion.choices?.[0]?.message?.content;
  let result;
  try {
    result = JSON.parse(content);
  } catch {
    return sendJson(response, 502, { error: 'Groq returned an invalid classification response. Please try again.' });
  }

  if (!CATEGORIES.includes(result.category) ||
      typeof result.confidence !== 'number' ||
      !Number.isFinite(result.confidence) ||
      result.confidence < 0 ||
      result.confidence > 100 ||
      typeof result.description !== 'string') {
    return sendJson(response, 502, { error: 'Groq returned an incomplete classification. Please try again.' });
  }

  return sendJson(response, 200, {
    category: result.category,
    confidence: result.confidence,
    description: result.description.slice(0, 500),
    model: MODEL
  });
}

loadEnvFile();

http.createServer(async (request, response) => {
  const url = new URL(request.url, `http://${request.headers.host || 'localhost'}`);
  if (request.method === 'POST' && url.pathname === '/api/classify') {
    try {
      await classify(request, response);
    } catch (error) {
      if (!response.writableEnded && !response.destroyed) {
        console.error('Classification request failed:', error.message);
        sendJson(response, 500, { error: 'Classification failed unexpectedly. Check the server console.' });
      }
    }
    return;
  }

  if (request.method === 'GET' && (url.pathname === '/' || url.pathname === '/sample.html')) {
    fs.readFile(path.join(__dirname, 'sample.html'), (error, html) => {
      if (error) {
        console.error('Could not read sample.html:', error.message);
        response.writeHead(500);
        response.end('Could not load sample.html.');
        return;
      }
      response.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
      response.end(html);
    });
    return;
  }

  response.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
  response.end('Not found.');
}).listen(PORT, '127.0.0.1', () => {
  console.log(`EcoVision is running at http://localhost:${PORT}`);
});
