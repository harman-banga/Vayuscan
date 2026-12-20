# VayuScan — Mysuru Dasara Jamboo Savari Command & Street LED System

A lightweight, offline-resilient Next.js (App Router) + Tailwind CSS civic command platform built for the college Social Innovation Project (SIP): **"Enhancing Crowd Safety and Experience during the Mysuru Dasara Jamboo Savari Procession."**

- **Zero paid APIs** and **zero external database setup** — deploys cleanly to Vercel in one click.
- **Multi-Device CCTV & Optional Drone Grid**: Connect multiple smartphones and USB/built-in webcams simultaneously via WebRTC (`PeerJS` P2P + QR code pairing at `/camera`), mapping each camera feed to a specific Mysuru corridor zone (with optional Aerial Drone toggle).
- **Offline-Resilient Cross-Tab Sync**: Uses browser `BroadcastChannel` + `localStorage` fallback so the Command Dashboard (`/`) updates Street-Level Digital LED Notice Boards (`/board`) instantaneously without requiring 4G/5G connectivity.

## Views

1. **Police & Ambulance Command Dashboard (`/`)**
   - **5-km Interactive Corridor Map**: Real OpenStreetMap (`Leaflet`) map of Mysore Palace → Chamaraja Circle → KR Circle → Sayyaji Rao Road → Devaraja Market → Mysuru Railway Station → Bannimantap Grounds, plus parallel bypass routing (`Albert Victor Rd`, `Dhanvantri Rd`, `Irwin Rd`) and a 1-click Google Maps bypass link.
   - **Multi-Camera CCTV & Drone Grid** (plus dedicated **CCTV & Drone Wall** tab): Pair phones via QR code (`/camera`), select local USB/built-in webcams (`enumerateDevices`), or run simulated CCTV/Drone feeds with live 6×4 CV occupancy/motion alerts.
   - **108 Emergency Green Corridor**: Animates an emerald bypass route around congested bottlenecks (`42% faster transit`).
   - **Critical Bottleneck Cards & Unified Dispatch Log**: Live density (`persons/m²`), trends, recommended police/MCC actions, and synchronized updates across Mysuru Police, MCC, 108 Ambulance, and Fire Services.

2. **Mobile / External Camera Node (`/camera`)**
   - Open on any smartphone (via the dashboard's QR code) to stream live rear/front video and edge CV crowd density telemetry for a chosen Mysuru CCTV pole or optional drone view.

3. **Street-Level Digital LED Notice Board (`/board`)**
   - High-contrast outdoor LED signboard aesthetic with **English + Kannada** signage, directional diversion arrows, 108 Ambulance yield override, heritage wall/tree safety warnings, and nearest amenities (`Drinking Water`, `Restrooms`, `First-Aid Booth`).

## Local Development

```bash
npm install
npm run dev
```

Open `http://localhost:3000` for the Command Dashboard, click **Connect Phone / Device** to pair phones via `/camera`, and click **Open Street LED Board** to preview `/board`.
