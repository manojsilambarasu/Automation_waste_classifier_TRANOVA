# TRANOVA: Smart Automated Waste Sorting System

*Sort Smart. Recycle Better.*

TRANOVA is a student project that uses computer vision to identify plastic, metal and paper waste, and is designed to sort each item into its own bin.

**HackSprint Phase 1 (Ideathon)** · Domain: Waste Management · Team ID: 58

> **Project stage:** ideation and early development. The CAD design and a starter AI model exist. The physical system has not been built and tested yet.

## Problem
- Mixed waste is difficult and time-consuming to sort by hand
- Poor segregation reduces the quality and value of recyclables
- Recyclable waste often fails to reach the right recycler or reseller
- Few systems combine identification, verification and sorting in one flow

## Objectives
| Objective | Description |
|---|---|
| Identify waste | Recognise plastic, metal and paper from camera images |
| Automate sorting | Move each item by conveyor and route it with a servo-driven chute |
| Detect contamination | Flag dirty, mixed or doubtful items for a person to check |
| Estimate value | Use material type, weight and market prices to estimate recovery value |
| Recommend a pathway | Suggest recycling, reuse or composting |
| Connect recyclers | List suitable recyclers and resellers for each material |
| Track impact | Record item counts, weights and bin levels on a dashboard |

## How it works
This is the designed flow.

```mermaid
flowchart LR
    A[Capture] --> B[Classify]
    B --> C{Confident?}
    C -- Yes --> D[Route to bin]
    C -- No --> E[Manual check]
    D --> F[Record]
    E --> F
    F --> G[Recommend next step]
```

1. **Capture:** the item stops under the camera in an evenly lit tunnel
2. **Classify:** the AI model scores the image and picks the most likely material
3. **Route:** the ESP32 tilts the chute and the belt delivers the item to its bin
4. **Verify:** low-confidence items are set aside for a person to check
5. **Record:** material, time and confidence are logged
6. **Recommend:** the system suggests recycling, reuse or a suitable buyer

## Hardware design
### Prototype (designed in CAD)
- Conveyor that carries one item into a lit camera tunnel
- Tilting chute that routes to Plastic, Metal or Paper
- Three bins of about 72 L each
- Footprint 850 × 800 mm, height about 1.55 m
- Stopping for manual removal of uncertain items is still to be added to the firmware

### Scale-up concept
- About 11.6 m long, with an inclined infeed and 8 m main belt
- Three 660 L wheeled containers
- Encoder-tracked sorting with swing-arm diverters

## AI model
A starter **MobileNetV3** classifier has been trained on the public RealWaste dataset. YOLO is an option for later.

**Overall accuracy: 84.6%** across Plastic, Metal, Paper and Other, on 713 held-back images.

| Material | Correctly found |
|---|---|
| Plastic | 63.0% |
| Metal | 81.5% |
| Paper and cardboard | 90.3% |

**Limitations**
- Plastic is the weakest class and needs more images
- The model has not been tested with our own camera
- Contamination detection and value estimation are not yet validated

## Web app (planned)
1. The user captures or uploads a photo
2. A Flask backend keeps the API key on the server
3. A vision model on the Groq API reads the image
4. The app shows the material, a confidence note and the next step

The web app needs internet access. Physical sorting is designed to use the on-device model. Contamination and value answers must be checked before anyone relies on them.

## Tech stack
| Layer | Tools | Status |
|---|---|---|
| Hardware | Camera, optional sensors, sorting mechanism | Designed in CAD |
| Programming and imaging | Python, OpenCV | Starter script written |
| AI / ML | MobileNetV3 (YOLO optional) | Starter model trained |
| Backend and AI service | Flask, Groq API | Planned |
| Database | MySQL or Firebase | Planned |
| Frontend | HTML, CSS, JavaScript | Planned |
| Control | Raspberry Pi, ESP32, servo motor | Firmware drafted, untested |

## Data
- **Public datasets:** RealWaste for initial training and testing
- **Custom images:** items photographed on our own belt under the same lights
- **Field data:** waste type, quantity and contamination level of test samples
- **Market data:** public or manually collected material prices
- **Future APIs:** recycler, buyer and market information

## Feasibility and budget
- **Technical:** built on widely documented tools
- **Operational:** one item at a time with a simple three-bin layout
- **Financial:** software is open source; hardware is the main cost, estimated at ₹57,363 with contingency

The budget is mostly planning estimates and still needs supplier quotes.

## Roadmap
- [ ] Finalise requirements, features and design
- [ ] Collect and prepare waste images
- [ ] Train and test the classifier
- [ ] Build sorting logic, value estimation and reseller connection
- [ ] Build the dashboard
- [ ] Test waste types and improve accuracy
- [ ] Integrate, evaluate and prepare the demo

## Risks and mitigation
| Risk | Mitigation |
|---|---|
| Low AI accuracy | Diverse dataset and proper training |
| Poor image quality | Good lighting and image preprocessing |
| Wrong classification | Confidence check and manual verification |
| Limited data | Combine public datasets with our own images |

## Team
| Member | Contribution |
|---|---|
| Ilanila K R (Team Leader) | Planning, coordination, report and presentation |
| Manoj C S | Requirement analysis, literature review, research gap |
| Ponsaravanaguru R P | AI model, dataset collection, waste classification |
| Sathriyan M | Hardware: camera, sensors, servo, Raspberry Pi / ESP32 |
| Bharathwaj V | Software, OpenCV integration, system testing |
| Shrinidhi M V | Documentation, dashboard, reports, validation |

**Faculty Mentor:** Maheswari K T\
**Institution:** Bannari Amman Institute of Technology

## Acknowledgement
Dataset: RealWaste, Single et al., licensed under CC BY-NC-SA 4.0 (non-commercial use).
