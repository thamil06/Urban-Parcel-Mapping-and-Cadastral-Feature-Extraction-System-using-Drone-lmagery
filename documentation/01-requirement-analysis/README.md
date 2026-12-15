# Module 1 - Requirement Analysis

This module defines the application objective, stakeholders, scope, functional requirements, non-functional requirements, hardware, software, constraints, and expected outcomes.

The approved project requirements are preserved in `../../../Reqirement Analysis/Requirement_Analaysis.md` from the workspace root.

## Development status

- [x] Requirement analysis preserved
- [x] Project objectives documented
- [x] Functional and non-functional requirements identified
- [x] Scope and limitations documented
- [x] Traceability matrix

## Requirement traceability

| Requirement | Current implementation evidence | Status |
|---|---|---|
| User authentication | FastAPI registration/login endpoints and React authentication screen | Implemented for local JSON storage |
| Drone image upload | Upload API, format validation, 50 MB limit and Pillow readability check | Implemented |
| Image preprocessing | Pillow preview generation and image metadata extraction | Implemented |
| Building detection | Documented heuristic edge-candidate processing | Not a trained AI model |
| Candidate parcel generation | Image-space candidates and optional four-corner georeferencing | Candidate-only |
| GIS mapping | React Leaflet and EPSG:4326 GeoJSON conversion | Implemented with limitations |
| Approximate area calculation | Equirectangular area approximation in the GIS service | Implemented for supplied WGS84 corners |
| Change detection | Backend image comparison endpoint and frontend comparison controls | Implemented as a basic comparison |
| Report generation | JSON report API and download endpoint | Implemented |
| PostgreSQL/PostGIS storage | Schema and Docker definitions | Prepared, not connected to runtime |
| Automated testing | Health and upload/process workflow tests | Initial coverage |

## Implementation roadmap

| Module | Deliverable | Current state |
|---|---|---|
| 1 | Requirement analysis and traceability | Completed |
| 2 | System analysis and feasibility | Guide present |
| 3 | System architecture | Guide present |
| 4 | Database design | Schema prepared |
| 5 | UI/UX design | Dashboard foundation present |
| 6 | Dataset preparation | Validation present; no dataset bundled |
| 7 | AI model development | No trained model loaded |
| 8 | GIS and parcel extraction | Basic georeferencing and GeoJSON present |
| 9 | Backend development | FastAPI foundation present |
| 10 | Frontend integration | React dashboard and API integration present |
| 11 | Testing, documentation and deployment | Initial tests and Docker definitions present |

The modules are completed only when their required behavior, tests, documentation and limitations have been verified. A guide file alone does not represent a completed module.

## Principal requirement

All AI-generated parcel boundaries are candidate boundaries. They require authoritative cadastral records and ground-survey validation before any legal or ownership-related use.
