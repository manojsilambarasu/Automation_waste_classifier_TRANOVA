# TRANOVA: Smart Automated Waste Sorting System

*Sort Smart. Recycle Better.*

TRANOVA is a student project that uses computer vision to identify
plastic, metal and paper waste, and is designed to sort each item into
its own bin. It was built for HackSprint Phase 1 (Ideathon), Waste
Management domain, Team ID 58.

## Problem
Sorting mixed waste by hand is slow and error-prone, and poor
segregation lowers the value of recyclables.

## How it is designed to work
1. A conveyor brings one item under a camera
2. An AI model classifies the material
3. A servo-driven chute routes it to the right bin
4. Low-confidence items are set aside for manual checking
5. Each result is recorded, with a recycling or reuse suggestion

## Planned features
- Contamination detection
- Recovery value estimation
- Recycler and reseller connection
- Waste and environmental impact dashboard

## Tech stack
Python, OpenCV, MobileNetV3, Raspberry Pi, ESP32, Flask, Groq API,
MySQL or Firebase, HTML/CSS/JavaScript

## Current status
| Part | Status |
|---|---|
| Hardware design | Designed in CAD |
| AI model | Starter model trained |
| Imaging script | Starter script written |
| Firmware | Drafted, untested |
| Web app and database | Planned |

The starter model reached 84.6% accuracy across Plastic, Metal, Paper
and Other on 713 held-back images. It has not yet been tested with our
own camera.

## Team
Ilanila K R (Team Leader), Bharathwaj V, Shrinidhi M V,
Ponsaravanaguru R P, Sathriyan M, Manoj C S

Faculty Mentor: Maheswari K T  
Bannari Amman Institute of Technology

## Dataset
RealWaste, Single et al., CC BY-NC-SA 4.0
