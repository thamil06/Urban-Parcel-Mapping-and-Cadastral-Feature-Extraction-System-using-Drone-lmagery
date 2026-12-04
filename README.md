# Urban Parcel Mapper

### AI-Based Automated Urban Parcel Mapping and Cadastral Feature Extraction System Using Drone Imagery

Urban Parcel Mapper is a project that combines artificial intelligence, computer vision and GIS to analyse drone imagery. It automatically extracts buildings, roads and other urban features, generates candidate parcel boundaries, and shows the results on an interactive web map.

## Problem Statement

Traditional urban cadastral mapping needs a lot of manual effort, time and technical expertise. Identifying buildings, land features and property boundaries across large urban areas is difficult. This project provides an automated system that analyses drone imagery, extracts urban features and generates candidate parcel boundaries through a digital mapping interface.

## Objectives

- Develop an automated urban mapping platform using drone imagery
- Identify buildings and other urban features using AI
- Extract building footprints using image segmentation
- Generate candidate parcel boundaries using GIS techniques
- Calculate approximate parcel areas from geographical coordinates
- Visualize extracted information on an interactive map
- Compare images from different time periods to detect changes
- Store and manage spatial data in a geospatial database
- Generate digital mapping reports
- Reduce manual effort in urban mapping workflows

## Modules (Proposed)

| Module | Description |
|---|---|
| User Authentication | Registration, login and role-based access |
| Drone Image Upload | Upload drone images with format and size validation |
| Image Preprocessing | Resize, enhance and prepare images for AI processing |
| AI Feature Extraction | Detect buildings, extract footprints, identify roads and urban features |
| Parcel Boundary Generation | Generate candidate parcel polygons with user inspection and correction |
| GIS Mapping | Display geographical features on an interactive map with coordinates |
| Area Calculation | Calculate approximate parcel areas and store results |
| Change Detection | Compare two images and highlight changes in buildings and land use |
| Report Generation | Generate and export mapping and analysis reports |
| Administration | Manage users, monitor processing activities and mapping projects |

## Workflow

1. Sign up and log in
2. Upload drone images
3. Preprocess images and run AI feature extraction
4. Review and correct candidate parcel boundaries on the map
5. Calculate areas, compare dates and export reports

## Tech Stack

| Technology | Purpose |
|---|---|
| Python | Main programming language |
| React.js and Tailwind CSS | Frontend and styling |
| FastAPI | Backend API |
| OpenCV | Image processing |
| PyTorch and YOLO | Deep learning and building detection |
| QGIS, GeoPandas, Rasterio | Geographical and raster processing |
| PostgreSQL and PostGIS | Spatial database |
| Git, GitHub and VS Code | Version control and development |

## Requirements

**Hardware (minimum):** Intel Core i5 or equivalent, 8 GB RAM, 256 GB SSD, integrated GPU (dedicated GPU recommended), Windows 10/11 or Linux, internet access.

**Non-functional:** performance, security, scalability, reliability, usability, maintainability and accuracy (AI predictions and measurements evaluated against reference datasets).

## First Prototype Scope

Authentication, Drone Image Upload, Image Preprocessing, AI Building Detection, Footprint Extraction, Candidate Parcel Boundaries and an interactive Map Dashboard.

## Expected Outcomes

- A web-based urban mapping application
- Automated building identification from drone images
- Building footprint and candidate parcel boundary maps
- Approximate parcel area calculations
- Detection of visible changes between image dates
- Centralized geographical data storage and digital reports

## Note

This system is a decision-support and mapping tool. AI-generated boundaries must be verified against authoritative cadastral records and ground survey measurements before any legal or ownership-related use.

## Status

Requirement analysis completed. Design and development in planning.

## Future Enhancements

- Mobile application
- Multilingual support
- Integration with official cadastral databases
- Automatic land-use classification
- Real-time drone image streaming
