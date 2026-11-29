# SuSa Home Studio · 3D Architectural & Interior Design Planner

Interactive **Three.js + WebGL2** 3D home & furnishing studio modeled 1:1 from a **99,30 m²** architectural apartment floorplan for **Sunaina, Sahil & Baby**.

## Highlights

- **1:1 Calibrated Floorplan (`35 px = 1.00 m`)**:
  - **Raum 1** (Open Living Lounge with 2.80 m panoramic glass wall)
  - **Küche & Dining** (Open culinary space, waterfall island & 6-seater dining)
  - **Raum 3** (Master Suite with double French doors onto the Loggia)
  - **Raum 2** (Baby Nursery & Atelier with double French doors onto the Loggia)
  - **Bad** (Luxury Spa Bathroom with frameless walk-in rain shower, backlit mirror & wall-hung fixtures)
  - **Flur** & **Abst.** (Entrance gallery & utility alcove)
  - **Loggia** (Covered south-west terrace with glass balustrade)
- **Multiple Camera Perspectives**:
  - **Dollhouse 3D** (Cutaway 1.12 m walls for panoramic interior layout design)
  - **Full Interior** (Full 2.78 m walls + ceiling spotlights)
  - **Top Plan** (Vertical architectural blueprint perspective)
  - **Walk-In 1st Person** (`WASD` / Arrow keys + drag/mouse look + `C` to switch between Adult `1.68 m` and Baby `0.78 m` eye-level + smooth wall/door collision)
- **Interactive Furnishing & Styling Studio**:
  - 30+ procedural PBR furniture, lighting, nursery, kitchen, art, rug, and plant models
  - Click-to-place, floor drag-and-drop, fine rotation (`Q` / `E` / slider), duplicate, remove, and 10 upholstery/wood finish swatches
  - 4 full-apartment style presets (*Warm Japandi*, *Berlin Loft*, *Nordic Family*, *Empty Shell*) + live parquet & wall paint switchers
  - Saved layouts in browser localStorage (with optional `/api/layouts` sync when run locally) + JSON export/import
- **Smart Home Controls**:
  - Per-room & master architectural lighting + dimmer + Time of Day (*Morning*, *Golden Hour*, *Evening*, *Midnight*)
  - **65" Smart OLED TV** ON/OFF with 4 live animated channels (*Fireplace*, *Dolomites Cinema*, *Baby Starlight Lullaby*, *Gallery Frame*) & dynamic room glow
  - **Spa Walk-In Rain Shower** ON/OFF with cascading water droplets, warm steam mist, wet reflective stone tiles & optional soothing WebAudio rain soundscape
  - Hinged interactive doors (click any door in 3D or toggle all)
- **Family Residents**:
  - Articulated, animated **Sunaina**, **Sahil**, and **Baby** figures with poses, floating nameplates, draggable placement, and 1-click family scene staging

## Running Locally

```bash
npm install
PORT=18770 node server.mjs
```

Open `http://127.0.0.1:18770` (Health check: `GET /healthz`).

## Static Build & GitHub Pages

```bash
npm install
npm run build
```

Builds the static site into `dist/` (including vendored Three.js modules, `CNAME`, and `.nojekyll`) and deploys automatically to `https://susa.abhinav.tech` via GitHub Actions.
