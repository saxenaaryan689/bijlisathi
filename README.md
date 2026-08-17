# BijliSathi - The Smart Grid Intelligence Layer

“Report Smart. Fix Fast. Stay Powered.”

BijliSathi is an intelligent digital layer built on top of existing electricity-distribution infrastructure. It transforms citizen electricity complaints into structured, prioritized, geographically clustered outage events and intelligently dispatches them to technicians.

## Features
- **Citizen Portal:** Multi-step wizard to report outages, upload images, and verify identity.
- **Operations Dashboard:** Live map, KPI tracking, and real-time activity feed.
- **Technician Portal:** Intelligent dispatch, route visualization, and task management.
- **Intelligence Engine:** Real-time geospatial clustering of complaints.
- **Priority Engine:** Rule-based AI for categorizing incidents (CRITICAL, HIGH, NORMAL).
- **Socket.io Sync:** Real-time bi-directional status updates.

## Tech Stack
- Frontend: React, Vite, Tailwind CSS v4, Framer Motion, Lucide React, React Router.
- Backend: Node.js, Express, TypeScript, MongoDB, Socket.io.

## Installation & Setup

1. Install all dependencies:
   ```bash
   npm run setup
   # Or install separately in root, client, and server
   ```

2. Configure environment variables in `server/.env`:
   ```
   MONGODB_URI=mongodb://localhost:27017/bijlisathi
   PORT=5000
   CLIENT_URL=http://localhost:5173
   ```

3. Seed the database with demo data:
   ```bash
   cd server
   npm run seed
   ```

4. Run the application:
   ```bash
   npm run dev
   ```

## Demo Scenario
Visit `/demo` in the application for a one-click hackathon simulation that creates 100 complaints, clusters them into an outage event, assigns a technician, and steps through the repair workflow.

## Disclaimer
This is a **HACKATHON PROTOTYPE**. Data is artificially seeded around Kanpur (Kalyanpur). It is NOT connected to real KESCo systems. No private customer information is used.
