import * as THREE from 'three';
import { APARTMENT_META, ROOMS, WALL_SEGMENTS, DOORS_CONFIG } from './floorplanData.js?v=2.5';
import {
  getParquetTexture,
  getLoggiaPaverTexture,
  getBathSlateTileTexture,
  getWhiteWallTileTexture,
  getPlasterBump,
  getMarbleTexture,
} from './textures.js?v=2.5';

export function buildApartment(scene) {
  const root = new THREE.Group();
  root.name = 'ApartmentShell';
  scene.add(root);

  const plasterBump = getPlasterBump();

  // Shared materials
  const wallMat = new THREE.MeshStandardMaterial({
    color: 0xf5f2ec,
    roughness: 0.86,
    metalness: 0.02,
    bumpMap: plasterBump,
    bumpScale: 0.004,
  });

  const extWallMat = new THREE.MeshStandardMaterial({
    color: 0xebe6dc,
    roughness: 0.9,
    metalness: 0.02,
    bumpMap: plasterBump,
    bumpScale: 0.006,
  });

  const baseboardMat = new THREE.MeshStandardMaterial({
    color: 0xfbfaf7,
    roughness: 0.48,
    metalness: 0.04,
  });

  const whiteFrameMat = new THREE.MeshStandardMaterial({
    color: 0xf4f3ef,
    roughness: 0.35,
    metalness: 0.08,
  });

  const extAnthraciteMat = new THREE.MeshStandardMaterial({
    color: 0x45494f,
    roughness: 0.42,
    metalness: 0.55,
  });

  const chromeMat = new THREE.MeshStandardMaterial({
    color: 0xd9dfe3,
    roughness: 0.16,
    metalness: 0.92,
  });

  const steelRailMat = new THREE.MeshStandardMaterial({
    color: 0x9aa0a6,
    roughness: 0.36,
    metalness: 0.72,
  });

  const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0xdff0f7,
    transparent: true,
    opacity: 0.24,
    roughness: 0.05,
    metalness: 0.06,
    reflectivity: 0.9,
    depthWrite: false,
  });

  const showerGlassMat = new THREE.MeshPhysicalMaterial({
    color: 0xe8f5f8,
    transparent: true,
    opacity: 0.28,
    roughness: 0.05,
    metalness: 0.05,
    depthWrite: false,
  });

  // 1. Exact L-Shaped Structural Slab (99.30 m² footprint)
  const slabMat = new THREE.MeshStandardMaterial({ color: 0xd8d2c7, roughness: 0.92 });
  const westSlab = new THREE.Mesh(new THREE.BoxGeometry(6.28, 0.26, 7.92), slabMat);
  westSlab.position.set(2.74, -0.135, 3.64);
  westSlab.receiveShadow = true;
  root.add(westSlab);

  const eastSlab = new THREE.Mesh(new THREE.BoxGeometry(7.78, 0.26, 9.72), slabMat);
  eastSlab.position.set(9.5, -0.135, 4.54);
  eastSlab.receiveShadow = true;
  root.add(eastSlab);

  const parquetTex = getParquetTexture('natural-oak', 5, 4);
  const parquetMat = new THREE.MeshStandardMaterial({
    map: parquetTex.map,
    bumpMap: parquetTex.bumpMap,
    bumpScale: 0.008,
    roughness: 0.4,
    metalness: 0.05,
  });

  const bathFloorMat = new THREE.MeshStandardMaterial({
    map: getBathSlateTileTexture(2.0, 3.2),
    roughness: 0.42,
    metalness: 0.08,
  });

  const showerFloorMat = new THREE.MeshStandardMaterial({
    map: getBathSlateTileTexture(1.4, 1.3),
    roughness: 0.4,
    metalness: 0.08,
  });

  const loggiaPaverMat = new THREE.MeshStandardMaterial({
    map: getLoggiaPaverTexture(5.8, 1.8),
    roughness: 0.78,
    metalness: 0.03,
  });

  const floorPlanes = [];
  function addFloorPatch(x1, z1, x2, z2, mat, y = 0.005, name = 'Floor') {
    const w = x2 - x1;
    const d = z2 - z1;
    const geo = new THREE.PlaneGeometry(w, d);
    geo.rotateX(-Math.PI / 2);
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set((x1 + x2) / 2, y, (z1 + z2) / 2);
    mesh.receiveShadow = true;
    mesh.name = name;
    mesh.userData.isFloor = true;
    root.add(mesh);
    floorPlanes.push(mesh);
    return mesh;
  }

  // Continuous warm European oak flooring throughout ALL dry rooms (Photos 01, 02, 04, 05, 07, 08, 09)
  addFloorPatch(0.0, 0.0, 3.11, 5.7, parquetMat, 0.005, 'Floor-Raum3');
  addFloorPatch(3.11, 0.0, 10.34, 1.83, parquetMat, 0.005, 'Floor-Flur');
  addFloorPatch(3.11, 1.83, 6.48, 5.7, parquetMat, 0.005, 'Floor-Raum2');
  addFloorPatch(5.77, 5.66, 13.08, 9.08, parquetMat, 0.005, 'Floor-Raum1');
  addFloorPatch(6.48, 1.83, 10.97, 5.66, parquetMat, 0.005, 'Floor-Kueche');
  addFloorPatch(10.34, 0.0, 13.08, 2.29, parquetMat, 0.005, 'Floor-Abst');

  // Brushed aluminum threshold transition strips (verified in Photo 05 & Photo 06)
  const flurThreshold = new THREE.Mesh(new THREE.BoxGeometry(0.025, 0.004, 1.82), chromeMat);
  flurThreshold.position.set(6.48, 0.007, 0.91);
  root.add(flurThreshold);

  const bathThreshold = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.004, 0.03), chromeMat);
  bathThreshold.position.set(12.29, 0.008, 2.29);
  root.add(bathThreshold);

  // Bad: Charcoal 30x30 cm matte slate-grey ceramic tiles (Photo 06)
  addFloorPatch(10.97, 2.29, 13.08, 4.45, bathFloorMat, 0.006, 'Floor-Bad');
  const showerFloorMesh = addFloorPatch(11.36, 4.45, 13.08, 5.76, showerFloorMat, 0.006, 'Floor-Shower');

  // Loggia: 40x40 cm concrete-grey terrace pavers (Photo 03)
  addFloorPatch(0.0, 5.74, 5.77, 7.48, loggiaPaverMat, 0.003, 'Floor-Loggia');

  // Exterior galvanized linear drainage grates along Loggia thresholds (Photo 03)
  const grateMat = new THREE.MeshStandardMaterial({ color: 0x8e9399, roughness: 0.45, metalness: 0.65 });
  const loggiaDrainNorth = new THREE.Mesh(new THREE.BoxGeometry(5.65, 0.006, 0.14), grateMat);
  loggiaDrainNorth.position.set(2.85, 0.005, 5.91);
  root.add(loggiaDrainNorth);

  const loggiaDrainEast = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.006, 1.5), grateMat);
  loggiaDrainEast.position.set(5.58, 0.005, 6.72);
  root.add(loggiaDrainEast);

  // 2. Wall Construction with Exact Openings & Smart Auto-Cutaway
  const fullWallParts = []; // { mesh, origY, origH, side }
  const upperWallParts = []; // { obj, side }
  const wallColliders = []; // 2D AABBs { minX, maxX, minZ, maxZ }

  const H = APARTMENT_META.wallHeight;
  const CUT_H = APARTMENT_META.cutawayHeight;

  function addWallBlock(cx, cy, cz, sx, sy, sz, isExt, side = null, isUpper = false, castShadow = true) {
    const geo = new THREE.BoxGeometry(sx, sy, sz);
    const mesh = new THREE.Mesh(geo, isExt ? extWallMat : wallMat);
    mesh.position.set(cx, cy, cz);
    mesh.castShadow = castShadow;
    mesh.receiveShadow = true;
    root.add(mesh);

    if (isUpper) {
      upperWallParts.push({ obj: mesh, side });
    } else {
      fullWallParts.push({ mesh, origY: cy, origH: sy, side });
    }
    return mesh;
  }

  for (const seg of WALL_SEGMENTS) {
    const ops = [...(seg.openings || [])].sort((a, b) => a.from - b.from);
    let cursor = seg.start;
    const wallSide = seg.exterior ? seg.side || null : null;

    const addSolidSpan = (a, b) => {
      const len = b - a;
      if (len <= 0.01) return;
      const mid = (a + b) / 2;
      const sx = seg.axis === 'x' ? len : seg.thickness;
      const sz = seg.axis === 'x' ? seg.thickness : len;
      const cx = seg.axis === 'x' ? mid : seg.pos;
      const cz = seg.axis === 'x' ? seg.pos : mid;

      addWallBlock(cx, H / 2, cz, sx, H, sz, seg.exterior, wallSide, false);

      wallColliders.push({
        minX: cx - sx / 2,
        maxX: cx + sx / 2,
        minZ: cz - sz / 2,
        maxZ: cz + sz / 2,
      });

      // Crisp 6 cm white baseboards along interior walls
      if (!seg.exterior && len > 0.2) {
        const bb = new THREE.Mesh(
          new THREE.BoxGeometry(
            seg.axis === 'x' ? len : seg.thickness + 0.014,
            0.062,
            seg.axis === 'x' ? seg.thickness + 0.014 : len
          ),
          baseboardMat
        );
        bb.position.set(cx, 0.031, cz);
        root.add(bb);
      }
    };

    for (const op of ops) {
      addSolidSpan(cursor, op.from);

      const len = op.to - op.from;
      const mid = (op.from + op.to) / 2;
      const sx = seg.axis === 'x' ? len : seg.thickness;
      const sz = seg.axis === 'x' ? seg.thickness : len;
      const cx = seg.axis === 'x' ? mid : seg.pos;
      const cz = seg.axis === 'x' ? seg.pos : mid;

      if (op.sill > 0.05) {
        addWallBlock(cx, op.sill / 2, cz, sx, op.sill, sz, seg.exterior, wallSide, false);
        wallColliders.push({
          minX: cx - sx / 2,
          maxX: cx + sx / 2,
          minZ: cz - sz / 2,
          maxZ: cz + sz / 2,
        });
      }

      if (op.head < H - 0.02) {
        const lh = H - op.head;
        addWallBlock(cx, op.head + lh / 2, cz, sx, lh, sz, seg.exterior, wallSide, true);
      }

      // Glazed windows & fixed sidelights alongside openable balcony doors (white interior / grey exterior)
      if (op.type === 'window' || op.type === 'french-door' || op.type === 'balcony-door') {
        const winGroup = new THREE.Group();
        const winH = op.head - op.sill;
        const frameDepth = Math.min(seg.thickness * 0.65, 0.12);

        // Outer frame
        const topBar = new THREE.Mesh(
          new THREE.BoxGeometry(seg.axis === 'x' ? len : frameDepth, 0.055, seg.axis === 'x' ? frameDepth : len),
          whiteFrameMat
        );
        topBar.position.set(cx, op.head - 0.027, cz);
        winGroup.add(topBar);

        const botBar = topBar.clone();
        botBar.position.set(cx, op.sill + 0.027, cz);
        winGroup.add(botBar);

        // Vertical jambs & center mullion
        const panes = op.type === 'french-door' ? 2 : 1;
        for (let p = 0; p <= panes; p++) {
          const t = op.from + (len * p) / panes;
          const post = new THREE.Mesh(
            new THREE.BoxGeometry(seg.axis === 'x' ? 0.05 : frameDepth, winH, seg.axis === 'x' ? frameDepth : 0.05),
            whiteFrameMat
          );
          post.position.set(
            seg.axis === 'x' ? t : cx,
            op.sill + winH / 2,
            seg.axis === 'x' ? cz : t
          );
          winGroup.add(post);
        }

        // Horizontal transom bar at y = 0.96m on Raum 1 Loggia fixed window (Photos 02 & 04)
        if (op.transomY) {
          const transom = new THREE.Mesh(
            new THREE.BoxGeometry(seg.axis === 'x' ? len : frameDepth, 0.055, seg.axis === 'x' ? frameDepth : len),
            whiteFrameMat
          );
          transom.position.set(cx, op.transomY, cz);
          winGroup.add(transom);
        }

        // Exterior anthracite grey trim strip on Loggia-facing side
        const extTrim = new THREE.Mesh(
          new THREE.BoxGeometry(seg.axis === 'x' ? len : 0.018, winH, seg.axis === 'x' ? 0.018 : len),
          extAnthraciteMat
        );
        extTrim.position.set(
          seg.axis === 'x' ? cx : cx - frameDepth / 2,
          op.sill + winH / 2,
          seg.axis === 'x' ? cz + frameDepth / 2 : cz
        );
        // Only border strip on top/sides so glass stays see-through
        extTrim.scale.y = 0.03;
        extTrim.position.y = op.head - 0.03;
        winGroup.add(extTrim);

        // Fixed glass panes (all of 'window', or only the fixed half of 'french-door')
        if (op.type === 'window') {
          const glass = new THREE.Mesh(
            new THREE.BoxGeometry(seg.axis === 'x' ? len - 0.05 : 0.016, winH - 0.06, seg.axis === 'x' ? 0.016 : len - 0.05),
            glassMat
          );
          glass.position.set(cx, op.sill + winH / 2, cz);
          winGroup.add(glass);

          // Fixed panoramic window keeps its collider so walkers don't pass through solid glass
          wallColliders.push({
            minX: cx - sx / 2,
            maxX: cx + sx / 2,
            minZ: cz - sz / 2,
            maxZ: cz + sz / 2,
          });
        } else if (op.type === 'french-door') {
          // Fixed panel on the non-active half; active half has its own hinged glazed door leaf!
          const halfLen = len / 2;
          const fixedCenter = op.activeSide === 'east' ? op.from + halfLen / 2 : op.to - halfLen / 2;
          const fGlass = new THREE.Mesh(
            new THREE.BoxGeometry(halfLen - 0.06, winH - 0.08, 0.016),
            glassMat
          );
          fGlass.position.set(fixedCenter, op.sill + winH / 2, cz);
          winGroup.add(fGlass);

          // Fixed half keeps collider, openable half stays walkable!
          wallColliders.push({
            minX: fixedCenter - halfLen / 2,
            maxX: fixedCenter + halfLen / 2,
            minZ: cz - sz / 2,
            maxZ: cz + sz / 2,
          });
        }

        root.add(winGroup);
        upperWallParts.push({ obj: winGroup, side: wallSide });
      }

      cursor = op.to;
    }

    addSolidSpan(cursor, seg.end);
  }

  // 3. Loggia Vertical Galvanized Steel Picket Balustrade (verified in Photos 03, 07, 08)
  const loggiaGroup = new THREE.Group();
  const railZ = 7.45;
  const railW = 5.74;

  const topRail = new THREE.Mesh(new THREE.BoxGeometry(railW + 0.06, 0.04, 0.065), steelRailMat);
  topRail.position.set(railW / 2 + 0.02, 1.03, railZ);
  topRail.castShadow = true;
  loggiaGroup.add(topRail);

  const bottomRail = new THREE.Mesh(new THREE.BoxGeometry(railW + 0.02, 0.03, 0.04), steelRailMat);
  bottomRail.position.set(railW / 2 + 0.02, 0.06, railZ);
  loggiaGroup.add(bottomRail);

  const picketCount = 44;
  for (let i = 0; i <= picketCount; i++) {
    const px = 0.08 + (i * (railW - 0.1)) / picketCount;
    const isMajor = i % 11 === 0;
    const picket = new THREE.Mesh(
      new THREE.BoxGeometry(isMajor ? 0.036 : 0.016, 0.98, isMajor ? 0.044 : 0.024),
      steelRailMat
    );
    picket.position.set(px, 0.54, railZ);
    picket.castShadow = true;
    loggiaGroup.add(picket);
  }
  root.add(loggiaGroup);

  // Collider along Loggia south railing
  wallColliders.push({ minX: -0.2, maxX: 5.82, minZ: 7.38, maxZ: 7.56 });

  // 4. Interactive Hinged Doors (White Entrance + White Interior + Glazed Balcony Doors)
  const doorObjects = [];
  const doorLeafMat = new THREE.MeshStandardMaterial({
    color: 0xf7f5f0,
    roughness: 0.4,
    metalness: 0.04,
  });

  function buildGlazedDoorLeaf(width, height) {
    const g = new THREE.Group();
    const st = 0.065;
    const frameThick = 0.055;
    // Left, right, top, bottom stiles
    const leftStile = new THREE.Mesh(new THREE.BoxGeometry(st, height, frameThick), whiteFrameMat);
    leftStile.position.set(st / 2, height / 2, 0);
    g.add(leftStile);

    const rightStile = new THREE.Mesh(new THREE.BoxGeometry(st, height, frameThick), whiteFrameMat);
    rightStile.position.set(width - st / 2, height / 2, 0);
    g.add(rightStile);

    const topRailD = new THREE.Mesh(new THREE.BoxGeometry(width, st, frameThick), whiteFrameMat);
    topRailD.position.set(width / 2, height - st / 2, 0);
    g.add(topRailD);

    const botRailD = new THREE.Mesh(new THREE.BoxGeometry(width, 0.09, frameThick), whiteFrameMat);
    botRailD.position.set(width / 2, 0.045, 0);
    g.add(botRailD);

    const pane = new THREE.Mesh(
      new THREE.BoxGeometry(width - st * 2, height - 0.16, 0.016),
      glassMat
    );
    pane.position.set(width / 2, height / 2 + 0.01, 0);
    g.add(pane);
    return g;
  }

  for (const dcfg of DOORS_CONFIG) {
    const pivot = new THREE.Group();
    pivot.position.set(dcfg.hinge.x, 0, dcfg.hinge.z);
    pivot.rotation.y = dcfg.isOpen ? dcfg.openAngle : dcfg.closedAngle;

    let leaf;
    if (dcfg.style === 'glazed') {
      leaf = buildGlazedDoorLeaf(dcfg.width, dcfg.height);
      leaf.traverse((c) => {
        if (c.isMesh) c.userData.doorId = dcfg.id;
      });
    } else {
      leaf = new THREE.Mesh(
        new THREE.BoxGeometry(dcfg.width, dcfg.height, 0.046),
        doorLeafMat
      );
      leaf.position.set(dcfg.width / 2, dcfg.height / 2, 0);
      leaf.castShadow = true;
      leaf.receiveShadow = true;
      leaf.userData.doorId = dcfg.id;

      // Overhead silver hydraulic closer on entrance door (Photos 01 & 04)
      if (dcfg.style === 'entrance') {
        const closer = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.055, 0.045), chromeMat);
        closer.position.set(0.26, dcfg.height - 0.07, 0.04);
        pivot.add(closer);
      }
    }
    pivot.add(leaf);

    // Brushed stainless lever handle
    const handleBar = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.011, 0.12, 12), chromeMat);
    handleBar.rotation.z = Math.PI / 2;
    handleBar.position.set(dcfg.width - 0.09, 1.02, 0.044);
    pivot.add(handleBar);

    const handleBarBack = handleBar.clone();
    handleBarBack.position.z = -0.044;
    pivot.add(handleBarBack);

    root.add(pivot);
    upperWallParts.push({ obj: pivot, side: null });

    doorObjects.push({
      ...dcfg,
      pivot,
      leaf,
      targetAngle: dcfg.isOpen ? dcfg.openAngle : dcfg.closedAngle,
    });
  }

  // 5. Real Handover Architectural Details (Photos 01, 04, 09)
  // 5a. Kitchen Water/Drain Stubs, Power Sockets & Ventilation Box on West face of Bad Wall (x = 10.89)
  const kitchenDetails = new THREE.Group();
  const outletPlateMat = new THREE.MeshStandardMaterial({ color: 0xf7f7f5, roughness: 0.35 });
  const ventBox = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.24, 0.24), outletPlateMat);
  ventBox.position.set(10.89, 2.42, 4.95);
  kitchenDetails.add(ventBox);

  // Hot/cold chrome angle valves + grey drain stub (visible in Photo 01 & 04)
  for (const vz of [3.58, 3.74]) {
    const valve = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.06, 12), chromeMat);
    valve.rotation.z = Math.PI / 2;
    valve.position.set(10.88, 0.56, vz);
    kitchenDetails.add(valve);
  }
  const drainStub = new THREE.Mesh(
    new THREE.CylinderGeometry(0.025, 0.025, 0.06, 12),
    new THREE.MeshStandardMaterial({ color: 0x45484d, roughness: 0.6 })
  );
  drainStub.rotation.z = Math.PI / 2;
  drainStub.position.set(10.88, 0.48, 3.66);
  kitchenDetails.add(drainStub);

  // Countertop electrical sockets
  for (const sz of [3.2, 4.15, 4.85]) {
    const sock = new THREE.Mesh(new THREE.BoxGeometry(0.015, 0.08, 0.15), outletPlateMat);
    sock.position.set(10.895, 1.12, sz);
    kitchenDetails.add(sock);
  }
  root.add(kitchenDetails);
  upperWallParts.push({ obj: kitchenDetails, side: null });

  // 5b. Abstellraum flush white electrical / heating manifold cabinet (Photo 09)
  const elecPanel = new THREE.Mesh(
    new THREE.BoxGeometry(0.025, 0.92, 0.64),
    new THREE.MeshStandardMaterial({ color: 0xf6f6f3, roughness: 0.35 })
  );
  elecPanel.position.set(13.04, 1.32, 0.62);
  root.add(elecPanel);

  // 6. Authentic Bathroom (`Bad` — matching Photo 06)
  const bathGroup = new THREE.Group();
  bathGroup.name = 'BathroomBuiltIns';

  const whiteTileMat = new THREE.MeshStandardMaterial({
    map: getWhiteWallTileTexture(2.6, 1.6),
    roughness: 0.16,
    metalness: 0.05,
  });
  const whiteTileTallMat = new THREE.MeshStandardMaterial({
    map: getWhiteWallTileTexture(2.2, 2.8),
    roughness: 0.16,
    metalness: 0.05,
  });
  const ceramicMat = new THREE.MeshStandardMaterial({ color: 0xfbfaf8, roughness: 0.14 });

  // Half-height 1.22m white-tiled Vorwand installation ledge (x = 11.04..11.34, z = 2.36..4.45)
  const preWall = new THREE.Mesh(new THREE.BoxGeometry(0.3, 1.22, 2.09), whiteTileMat);
  preWall.position.set(11.19, 0.61, 3.405);
  preWall.castShadow = true;
  preWall.receiveShadow = true;
  bathGroup.add(preWall);

  const preWallLedge = new THREE.Mesh(
    new THREE.BoxGeometry(0.31, 0.025, 2.1),
    new THREE.MeshStandardMaterial({ color: 0xf4f3ef, roughness: 0.25 })
  );
  preWallLedge.position.set(11.19, 1.23, 3.405);
  bathGroup.add(preWallLedge);

  // White rectangular wall-hung ceramic washbasin + chrome tap + exposed chrome bottle-trap siphon (Photo 06)
  const basinBody = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.16, 0.62), ceramicMat);
  basinBody.position.set(11.56, 0.79, 2.98);
  basinBody.castShadow = true;
  bathGroup.add(basinBody);

  const basinInner = new THREE.Mesh(
    new THREE.BoxGeometry(0.34, 0.02, 0.5),
    new THREE.MeshStandardMaterial({ color: 0xe9ecef, roughness: 0.18 })
  );
  basinInner.position.set(11.58, 0.865, 2.98);
  bathGroup.add(basinInner);

  const faucetStem = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.018, 0.14, 14), chromeMat);
  faucetStem.position.set(11.39, 0.93, 2.98);
  bathGroup.add(faucetStem);
  const faucetSpout = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.02, 0.024), chromeMat);
  faucetSpout.position.set(11.44, 0.98, 2.98);
  bathGroup.add(faucetSpout);

  // Exposed chrome siphon & twin angle valves under basin
  const siphonPipe = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.24, 12), chromeMat);
  siphonPipe.position.set(11.52, 0.6, 2.98);
  bathGroup.add(siphonPipe);
  const siphonBack = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.2, 12), chromeMat);
  siphonBack.rotation.z = Math.PI / 2;
  siphonBack.position.set(11.43, 0.52, 2.98);
  bathGroup.add(siphonBack);

  // Subtle backlit mirror above basin
  const mirrorHaloMat = new THREE.MeshStandardMaterial({
    color: 0xfff0d4,
    emissive: 0xffdca8,
    emissiveIntensity: 1.4,
    roughness: 0.3,
  });
  const mirrorHalo = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.72, 0.58), mirrorHaloMat);
  mirrorHalo.position.set(11.06, 1.66, 2.98);
  bathGroup.add(mirrorHalo);

  const mirrorFace = new THREE.Mesh(
    new THREE.BoxGeometry(0.025, 0.68, 0.54),
    new THREE.MeshStandardMaterial({ color: 0xdce4ea, roughness: 0.04, metalness: 0.92 })
  );
  mirrorFace.position.set(11.072, 1.66, 2.98);
  bathGroup.add(mirrorFace);

  // White wall-hung ceramic WC + white dual-flush plate (Photo 06)
  const wcBowl = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.32, 0.37), ceramicMat);
  wcBowl.position.set(11.58, 0.34, 3.88);
  wcBowl.castShadow = true;
  bathGroup.add(wcBowl);

  const wcLid = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.032, 24), ceramicMat);
  wcLid.position.set(11.66, 0.51, 3.88);
  bathGroup.add(wcLid);

  const flushPlate = new THREE.Mesh(new THREE.BoxGeometry(0.015, 0.16, 0.24), outletPlateMat);
  flushPlate.position.set(11.345, 1.02, 3.88);
  bathGroup.add(flushPlate);

  // Walk-In Shower Zone (full-height white ceramic wall tiles on chase, south wall & east wall!)
  const showerChase = new THREE.Mesh(new THREE.BoxGeometry(0.34, 2.28, 1.28), whiteTileTallMat);
  showerChase.position.set(11.21, 1.14, 5.09);
  bathGroup.add(showerChase);

  const showerSouthTile = new THREE.Mesh(new THREE.PlaneGeometry(1.72, 2.28), whiteTileTallMat);
  showerSouthTile.rotation.y = Math.PI;
  showerSouthTile.position.set(12.2, 1.14, 5.71);
  bathGroup.add(showerSouthTile);

  const showerEastTile = new THREE.Mesh(new THREE.PlaneGeometry(1.32, 2.28), whiteTileTallMat);
  showerEastTile.rotation.y = -Math.PI / 2;
  showerEastTile.position.set(13.04, 1.14, 5.06);
  bathGroup.add(showerEastTile);

  const showerNicheGlow = new THREE.Mesh(
    new THREE.BoxGeometry(0.03, 0.28, 0.46),
    new THREE.MeshStandardMaterial({
      color: 0xffe5bd,
      emissive: 0xffd194,
      emissiveIntensity: 0.9,
    })
  );
  showerNicheGlow.position.set(11.38, 1.28, 5.1);
  bathGroup.add(showerNicheGlow);

  // Optional subtle glass partition screen (can hide in cutaway)
  const showerPartition = new THREE.Mesh(new THREE.BoxGeometry(0.95, 2.12, 0.018), showerGlassMat);
  showerPartition.position.set(11.86, 1.06, 4.46);
  bathGroup.add(showerPartition);

  const showerBrace = new THREE.Mesh(new THREE.BoxGeometry(0.96, 0.022, 0.028), chromeMat);
  showerBrace.position.set(11.86, 2.12, 4.46);
  bathGroup.add(showerBrace);

  // Square stainless point drain in shower floor (Photo 06)
  const drainGrate = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.008, 0.14), chromeMat);
  drainGrate.position.set(12.18, 0.009, 5.25);
  bathGroup.add(drainGrate);

  // Chrome Shower Slide-Bar + Overhead Rain Shower Head
  const showerRiser = new THREE.Mesh(new THREE.CylinderGeometry(0.013, 0.013, 1.18, 12), chromeMat);
  showerRiser.position.set(12.18, 1.62, 5.65);
  bathGroup.add(showerRiser);

  const showerArm = new THREE.Mesh(new THREE.BoxGeometry(0.024, 0.024, 0.46), chromeMat);
  showerArm.position.set(12.18, 2.19, 5.42);
  bathGroup.add(showerArm);

  const showerHead = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.022, 0.3), chromeMat);
  showerHead.position.set(12.18, 2.17, 5.2);
  bathGroup.add(showerHead);

  const showerMixer = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.05, 0.07), chromeMat);
  showerMixer.position.set(12.18, 1.1, 5.66);
  bathGroup.add(showerMixer);

  root.add(bathGroup);
  // Keep collider tight to Vorwand/WC/basin edge so walking straight into Bad & shower is smooth
  wallColliders.push({ minX: 11.0, maxX: 11.62, minZ: 2.35, maxZ: 5.75 });

  // 7. Ceiling Slab & Recessed Spotlights
  const ceilingGroup = new THREE.Group();
  const mainCeiling = new THREE.Mesh(
    new THREE.BoxGeometry(13.6, 0.14, 9.5),
    new THREE.MeshStandardMaterial({ color: 0xfaf8f4, roughness: 0.88 })
  );
  mainCeiling.position.set(6.52, H + 0.07, 4.52);
  ceilingGroup.add(mainCeiling);

  const spotBezels = [];
  for (const room of ROOMS) {
    for (const lp of room.lightPos) {
      const bezel = new THREE.Mesh(
        new THREE.CylinderGeometry(0.085, 0.085, 0.02, 20),
        new THREE.MeshStandardMaterial({
          color: 0xfff6e5,
          emissive: 0xffe0b2,
          emissiveIntensity: 1.5,
        })
      );
      bezel.position.set(lp.x, H - 0.005, lp.z);
      ceilingGroup.add(bezel);
      spotBezels.push({ roomId: room.id, mesh: bezel });
    }
  }
  ceilingGroup.visible = false;
  root.add(ceilingGroup);

  const loggiaSoffit = new THREE.Mesh(
    new THREE.BoxGeometry(5.85, 0.16, 1.82),
    new THREE.MeshStandardMaterial({ color: 0xebe6dc, roughness: 0.85 })
  );
  loggiaSoffit.position.set(2.88, H + 0.02, 6.62);
  root.add(loggiaSoffit);
  upperWallParts.push({ obj: loggiaSoffit, side: 'south' });

  // 8. U-Shaped Courtyard Context & Sunlit Trees (Photos 02, 07, 08)
  const exteriorContext = new THREE.Group();
  exteriorContext.name = 'CourtyardContext';

  const wingWhiteMat = new THREE.MeshStandardMaterial({ color: 0xf0ede6, roughness: 0.88 });
  const winDarkMat = new THREE.MeshStandardMaterial({ color: 0x43515e, roughness: 0.35, metalness: 0.3 });

  // Opposite 5-story courtyard wing visible from Loggia, Raum 2 & Raum 3
  const oppositeWing = new THREE.Mesh(new THREE.BoxGeometry(22, 17, 5), wingWhiteMat);
  oppositeWing.position.set(2.5, -3.5, 21.5);
  exteriorContext.add(oppositeWing);

  // Architectural balconies & window bands on opposite courtyard wing
  for (let floor = -2; floor <= 2; floor++) {
    const fy = floor * 3.0 + 0.4;
    for (let bx = -5; bx <= 9; bx += 3.5) {
      const winBand = new THREE.Mesh(new THREE.BoxGeometry(1.9, 1.8, 0.12), winDarkMat);
      winBand.position.set(bx, fy + 0.6, 18.98);
      exteriorContext.add(winBand);

      const balcSlab = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.18, 1.1), wingWhiteMat);
      balcSlab.position.set(bx, fy - 0.35, 18.45);
      exteriorContext.add(balcSlab);

      const balcRail = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.85, 0.05), steelRailMat);
      balcRail.position.set(bx, fy + 0.12, 17.92);
      exteriorContext.add(balcRail);
    }
  }

  // East courtyard return wing
  const eastWing = new THREE.Mesh(new THREE.BoxGeometry(6, 17, 16), wingWhiteMat);
  eastWing.position.set(22, -3.5, 10);
  exteriorContext.add(eastWing);

  // Lush sunlit green courtyard trees outside Loggia & Raum 2 (verified in Photo 08)
  const foliageMat = new THREE.MeshStandardMaterial({ color: 0x5c7d4b, roughness: 0.86 });
  const foliageMat2 = new THREE.MeshStandardMaterial({ color: 0x719259, roughness: 0.84 });
  const trees = [
    { x: -1.8, z: 11.2, r: 2.4, y: -0.6 },
    { x: 2.1, z: 12.6, r: 2.8, y: -0.1 },
    { x: 5.4, z: 13.8, r: 2.4, y: -0.4 },
    { x: 17.5, z: 10.5, r: 2.5, y: -1.0 },
  ];
  for (let i = 0; i < trees.length; i++) {
    const t = trees[i];
    const crown = new THREE.Mesh(
      new THREE.IcosahedronGeometry(t.r, 2),
      i % 2 === 0 ? foliageMat : foliageMat2
    );
    crown.position.set(t.x, t.y, t.z);
    exteriorContext.add(crown);
  }
  scene.add(exteriorContext);

  // 9. Smart Wall Mode Controller ('auto' | 'cutaway' | 'full')
  let currentWallMode = 'auto';
  let currentShowCeiling = false;

  function applyWallCut(dropSides = new Set()) {
    const isLowAll = currentWallMode === 'cutaway';
    const isAuto = currentWallMode === 'auto';

    for (const item of fullWallParts) {
      const m = item.mesh;
      const shouldDrop = isLowAll || (isAuto && item.side && dropSides.has(item.side));
      const targetH = isLowAll ? CUT_H : 0.36;

      if (shouldDrop && item.origH > targetH) {
        const scale = targetH / item.origH;
        m.scale.y = scale;
        m.position.y = (item.origH * scale) / 2;
      } else {
        m.scale.y = 1;
        m.position.y = item.origY;
      }
    }

    for (const u of upperWallParts) {
      if (isLowAll) {
        u.obj.visible = false;
      } else if (isAuto && u.side && dropSides.has(u.side)) {
        u.obj.visible = false;
      } else {
        u.obj.visible = true;
      }
    }

    bathGroup.scale.y = 1;
    const hideShowerUpper = isLowAll;
    showerPartition.visible = !hideShowerUpper;
    showerBrace.visible = !hideShowerUpper;
    showerRiser.visible = !hideShowerUpper;
    showerArm.visible = !hideShowerUpper;
    showerHead.visible = !hideShowerUpper;
    ceilingGroup.visible = Boolean(currentShowCeiling && currentWallMode === 'full');
  }

  function setWallMode(mode, showCeiling = false) {
    currentWallMode = mode;
    currentShowCeiling = Boolean(showCeiling);
    applyWallCut(new Set());
  }

  function updateSmartWalls(camera, target) {
    if (currentWallMode !== 'auto') return;
    const drop = new Set();
    // Drop exterior walls on the camera-facing side of the apartment so nothing ever blocks your view
    if (camera.position.z > target.z + 1.2 && camera.position.z > 6.0) drop.add('south');
    if (camera.position.z < target.z - 1.2 && camera.position.z < 2.2) drop.add('north');
    if (camera.position.x > target.x + 1.2 && camera.position.x > 10.5) drop.add('east');
    if (camera.position.x < target.x - 1.2 && camera.position.x < 2.5) drop.add('west');
    if (camera.position.x < 5.5 && target.x >= 5.7) drop.add('loggia-west');
    applyWallCut(drop);
  }

  function setFloorStyle(styleName) {
    const tex = getParquetTexture(styleName, 5, 4);
    parquetMat.map = tex.map;
    parquetMat.bumpMap = tex.bumpMap;
    parquetMat.roughness = styleName === 'honed-travertine' ? 0.32 : 0.4;
    parquetMat.needsUpdate = true;
  }

  function setWallStyle(styleName) {
    const colors = {
      'gallery-alabaster': 0xf5f2ec,
      'warm-greige': 0xe5ddd2,
      'sage-atelier': 0xdbe3dc,
      'terracotta-blush': 0xebd9cf,
    };
    wallMat.color.setHex(colors[styleName] || 0xf5f2ec);
  }

  setWallMode('auto', false);

  return {
    root,
    floorPlanes,
    wallColliders,
    doorObjects,
    spotBezels,
    mirrorHaloMat,
    showerNicheGlow,
    showerFloorMat,
    showerFloorMesh,
    showerNozzlePos: new THREE.Vector3(12.18, 2.15, 5.2),
    setWallMode,
    updateSmartWalls,
    getWallMode: () => currentWallMode,
    setFloorStyle,
    setWallStyle,
  };
}
