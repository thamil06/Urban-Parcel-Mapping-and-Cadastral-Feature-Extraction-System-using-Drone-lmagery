# Module 2 - System Analysis and Feasibility

This module analyzes the current manual workflow, the proposed web-based workflow, and whether the project is feasible under the current technology, cost, operational, and risk constraints.

## Module status

- [x] Existing system analyzed
- [x] Proposed system analyzed
- [x] Technical feasibility assessed
- [x] Economic feasibility assessed
- [x] Operational feasibility assessed
- [x] System limitations documented
- [x] Risk analysis completed
- [x] Current implementation gaps identified

## 1. Existing system analysis

The existing cadastral and urban-mapping process is primarily manual:

1. Surveyors collect or receive aerial or drone imagery.
2. Operators inspect the imagery visually.
3. Buildings and visible urban features are identified by hand.
4. Measurements and parcel boundaries are transferred into maps or cadastral records.
5. Updated imagery is compared with older imagery through manual review.
6. Reports and maps are produced by separate tools or document preparation.

### Existing-system problems

| Problem | Impact |
|---|---|
| Manual feature identification | Slow and dependent on operator availability |
| Separate surveying and digitization tools | Repeated data entry and inconsistent workflows |
| Limited automated comparison | Difficult to detect changes across image dates |
| Inconsistent update cycles | Maps can become outdated |
| Human measurement variation | Potential differences in digitized geometry and area |
| Limited traceability | Processing method and source metadata may not be recorded consistently |

The existing process is suitable for authoritative surveying, but it is inefficient for initial screening and repeatable candidate mapping.

## 2. Proposed system analysis

The proposed system is a modular web application that:

1. Registers and authenticates an analyst.
2. Uploads a JPEG, PNG, TIFF, or WebP image.
3. Validates image readability and extracts dimensions and format metadata.
4. Creates a preview and stores image metadata.
5. Runs a documented processing method.
6. Stores candidate image-space features.
7. Accepts four-corner WGS84 georeferencing metadata.
8. Converts candidate boxes to EPSG:4326 GeoJSON.
9. Calculates a small-area approximation for candidate polygons.
10. Displays results on an interactive map.
11. Generates and downloads a JSON summary report.

### Current proposed-system workflow

```text
Analyst
  -> Authenticate
  -> Upload aerial/drone image
  -> Validate and create preview
  -> Start processing
  -> Review candidate features
  -> Supply four-corner georeferencing
  -> View GeoJSON on Leaflet map
  -> Compare images or generate report
```

### Functional boundaries

| Capability | Current behavior |
|---|---|
| Authentication | Local registration/login with a bearer token |
| Image upload | Format, size, and Pillow readability validation |
| Preprocessing | Preview generation and metadata extraction |
| Feature extraction | Documented heuristic edge-candidate regions |
| GIS conversion | Four-corner WGS84 interpolation to EPSG:4326 GeoJSON |
| Area calculation | Equirectangular approximation for small polygons |
| Change detection | Basic image comparison endpoint |
| Reporting | JSON summary report |
| Storage | Local JSON store in the development runtime |

The system is a decision-support application. It does not currently provide a trained building-segmentation model or authoritative cadastral boundaries.

## 3. Stakeholder and role analysis

| Stakeholder | Need | System responsibility |
|---|---|---|
| Urban planning analyst | Upload imagery and review candidate features | Clear status, map results, and limitations |
| Survey or cadastral specialist | Validate spatial outputs | Authoritative reference and ground-survey workflow |
| Project administrator | Manage users and project records | Roles, auditability, and controlled access |
| Developer or maintainer | Extend AI, GIS, and database modules | Modular APIs and documented boundaries |
| Academic evaluator | Verify the project and its claims | Tests, documentation, and reproducible setup |

## 4. Technical feasibility

### Feasible with the current stack

| Area | Evidence in the current project |
|---|---|
| Web API | FastAPI application and REST routes |
| User interface | React, Vite, Axios, React Leaflet, and Recharts |
| Image validation | Pillow image verification and preview generation |
| Candidate processing | Documented heuristic edge-candidate service |
| GIS output | GeoJSON conversion from image-space boxes |
| Spatial database design | PostgreSQL/PostGIS schema and Docker definitions |
| Testing | FastAPI TestClient health and upload/process workflow tests |

### Technical constraints

- The current runtime uses a local JSON file rather than PostgreSQL/PostGIS.
- The default processor does not load a trained model.
- The four-corner georeference is manually supplied and is not validated against a projected coordinate system.
- Area calculation uses an approximate equirectangular method and is not a cadastral survey measurement.
- The current change-detection method is basic and requires calibration for production use.
- The local JSON store is not suitable for concurrent multi-user production use.

### Technical feasibility conclusion

The project is technically feasible as a modular academic and planning application. Production cadastral mapping requires additional work:

1. Replace the JSON store with PostgreSQL/PostGIS.
2. Integrate a validated building-segmentation model.
3. Add projected-CRS transformation and geometry validation.
4. Integrate authoritative cadastral reference data.
5. Add a human review and approval workflow.

## 5. Economic feasibility

The project uses open-source components and can operate without paid software for the development phase:

- Python, FastAPI, Pillow, React, Vite, Leaflet, and Recharts
- PostgreSQL and PostGIS
- Docker for optional local deployment
- Public basemap tiles for visualization, subject to provider terms

### Cost factors

| Cost category | Development expectation |
|---|---|
| Software licenses | Low; open-source components are used |
| Development hardware | Existing workstation; GPU optional for model training |
| Database infrastructure | Local container or managed PostgreSQL/PostGIS |
| Imagery | Public datasets or licensed drone imagery |
| Model training | Compute cost depends on dataset size and training method |
| Production operation | Hosting, storage, backups, monitoring, and security |

### Economic feasibility conclusion

The prototype is economically feasible because the core stack is open source. A production deployment has additional costs for secure hosting, storage, model training, imagery licensing, backups, and authoritative cadastral data.

## 6. Operational feasibility

The workflow is operationally feasible for a trained analyst because it follows a clear sequence:

1. Authenticate.
2. Upload an image.
3. Review upload metadata and preview.
4. Start processing.
5. Review candidate regions.
6. Supply georeferencing when real-world geometry is required.
7. Export or report results.

### Operational controls

- Invalid file formats are rejected.
- Files above 50 MB are rejected.
- Unreadable images are rejected.
- Processing status is visible to the user.
- The interface distinguishes candidate features from verified boundaries.
- API errors are shown to the user.

### Operational feasibility conclusion

The current workflow is feasible for demonstrations and planning-oriented analysis. It is not operationally ready for legal cadastral use until spatial validation, authoritative reference data, review controls, and production storage are added.

## 7. System limitations

| Limitation | Consequence | Required mitigation |
|---|---|---|
| No trained segmentation model | Heuristic regions are not verified buildings | Train or integrate and evaluate a model |
| Local JSON storage | No concurrent multi-user database guarantees | Connect PostgreSQL/PostGIS |
| Manual georeferencing | Incorrect corners cause incorrect spatial output | Validate CRS and support metadata import |
| Equirectangular area approximation | Area may be inaccurate for larger or distorted polygons | Use projected CRS and geodesic or planar area methods |
| No authoritative cadastral layer | Candidate parcels cannot be legally verified | Integrate licensed cadastral reference data |
| Basic change detection | Changes may be false positives or missed | Add calibrated, time-aware comparison |
| No production authentication controls | Current local auth is not a production security boundary | Add password policy, secure secrets, authorization, and audit logs |

## 8. Risk analysis

| Risk | Likelihood | Impact | Mitigation |
|---|---|---|---|
| Model produces false building detections | High until validated | High | Use confidence thresholds, evaluation metrics, and human review |
| Incorrect georeferencing | Medium | High | Validate corners, CRS metadata, and image orientation |
| Candidate boundary treated as legal parcel | Medium | Critical | Label all outputs as candidate-only and require survey validation |
| Local JSON data loss or corruption | Medium | High | Add database transactions, backups, and file locking |
| Unauthorized access | Medium | High | Add role-based authorization and secure secret management |
| Large image processing slowdown | Medium | Medium | Add tiling, background workers, limits, and resource monitoring |
| Public basemap provider restriction | Low | Medium | Document provider terms and support offline/local basemaps |
| Dataset license or privacy violation | Medium | High | Record source, license, consent, and retention policy |

### Risk acceptance

The project may proceed as a candidate-mapping prototype when the critical legal-boundary risk remains explicitly controlled. Production use is not acceptable until authoritative cadastral validation and survey verification are implemented.

## 9. Feasibility decision

| Feasibility dimension | Decision | Reason |
|---|---|---|
| Technical | Feasible with staged development | Core web, image, GIS, and database components are available |
| Economic | Feasible for prototype | Open-source stack minimizes initial cost |
| Operational | Feasible for planning and demonstrations | Workflow is usable but requires trained review |
| Production cadastral use | Not yet feasible | No validated model, authoritative reference, or projected CRS workflow |

## 10. Module acceptance criteria

Module 2 is complete when:

- Existing and proposed systems are documented.
- Technical, economic, and operational feasibility are evaluated.
- Current implementation evidence is separated from future requirements.
- Limitations and risks are explicit.
- The legal-boundary warning is retained.
- The proposed system is not described as production-ready.

## 11. Traceability to Module 1

| Module 1 requirement | Module 2 analysis |
|---|---|
| Upload and preprocessing | Feasible with current Pillow and FastAPI implementation |
| AI feature extraction | Feasible only as a future validated model integration |
| Candidate parcel generation | Feasible as candidate-only output |
| GIS mapping and area | Feasible with georeferencing; projected CRS is a required upgrade |
| Change detection | Feasible as a basic prototype; calibration is required |
| Report generation | Feasible with the current JSON report API |
| Database management | PostgreSQL/PostGIS is technically feasible but not connected to runtime |
| Security and access control | Current local authentication is insufficient for production |
