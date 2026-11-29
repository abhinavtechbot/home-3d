import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { APARTMENT_META, ROOMS, WALL_SEGMENTS, PHOTO_SPOTS } from './floorplanData.js?v=2.5';
import { buildApartment } from './apartmentBuilder.js?v=2.5';
import {
  CATALOG_CATEGORIES,
  CATALOG_ITEMS,
  SWATCH_PALETTE,
  STYLE_PRESETS,
  createFurnitureMesh,
} from './furnitureCatalog.js?v=2.5';
import { createFamilySystem } from './characters.js?v=2.5';
import { createSmartHomeEffects } from './effects.js?v=2.5';

// --- 1. Core WebGL Renderer, Scene & Cameras ---
const container = document.getElementById('canvas-container');
const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.06;
renderer.outputColorSpace = THREE.SRGBColorSpace;
container.appendChild(renderer.domElement);

const scene = new THREE.Scene();

function isMobileScreen() {
  return window.innerWidth <= 768;
}

function getOverviewPreset() {
  const portrait = window.innerWidth < window.innerHeight;
  return portrait
    ? { pos: { x: 18.2, y: 15.8, z: 19.8 }, target: { x: APARTMENT_META.center.x, y: 0.4, z: APARTMENT_META.center.z }, fov: 56 }
    : { pos: { x: 14.8, y: 11.4, z: 15.6 }, target: { x: APARTMENT_META.center.x, y: 0.5, z: APARTMENT_META.center.z }, fov: 46 };
}

function getBlueprintPreset() {
  const portrait = window.innerWidth < window.innerHeight;
  return portrait
    ? { pos: { x: APARTMENT_META.center.x, y: 26.5, z: APARTMENT_META.center.z + 0.02 }, target: { x: APARTMENT_META.center.x, y: 0, z: APARTMENT_META.center.z }, fov: 54 }
    : { pos: { x: APARTMENT_META.center.x, y: 18.4, z: APARTMENT_META.center.z + 0.02 }, target: { x: APARTMENT_META.center.x, y: 0, z: APARTMENT_META.center.z }, fov: 42 };
}

const initOv = getOverviewPreset();
const camera = new THREE.PerspectiveCamera(initOv.fov, window.innerWidth / window.innerHeight, 0.08, 90);
camera.position.set(initOv.pos.x, initOv.pos.y, initOv.pos.z);

const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.dampingFactor = 0.075;
controls.screenSpacePanning = false;
if ('zoomToCursor' in controls) controls.zoomToCursor = true;
controls.rotateSpeed = 0.78;
controls.panSpeed = 0.95;
controls.zoomSpeed = 0.95;
controls.target.set(initOv.target.x, initOv.target.y, initOv.target.z);
controls.maxPolarAngle = Math.PI * 0.485;
controls.minDistance = 1.0;
controls.maxDistance = 36;

// --- 2. Build 3D Apartment, Smart Home Effects, Furniture & Family ---
const apartment = buildApartment(scene);
const effects = createSmartHomeEffects(scene, renderer, apartment);

const furnitureGroup = new THREE.Group();
furnitureGroup.name = 'PlacedFurniture';
scene.add(furnitureGroup);
effects.bindFurnitureGroup(furnitureGroup);

const family = createFamilySystem(scene);

// Golden floor selection halo ring
const selectionRing = new THREE.Mesh(
  new THREE.RingGeometry(0.55, 0.62, 48),
  new THREE.MeshBasicMaterial({
    color: 0xe8c796,
    side: THREE.DoubleSide,
    transparent: true,
    opacity: 0.88,
    depthTest: false,
  })
);
selectionRing.rotation.x = -Math.PI / 2;
selectionRing.position.y = 0.022;
selectionRing.visible = false;
selectionRing.renderOrder = 8;
scene.add(selectionRing);

// --- 3. State Management ---
let currentViewMode = 'dollhouse'; // 'dollhouse' | 'interior' | 'blueprint' | 'walkin'
let currentFloorStyle = 'natural-oak';
let currentWallStyle = 'gallery-alabaster';
let interactionMode = 'navigate'; // 'navigate' (drag orbits) | 'move' (drag moves any furniture)
let showPhotoPins = true;
let activePhotoIdx = -1;
let photoEmptyShell = true;
let selectedObject = null;
let activeCategory = 'all';

// Smooth camera glide tween state
let camTween = null;
function flyCameraTo(pos, target, duration = 0.95, fov = 46) {
  camTween = {
    startPos: camera.position.clone(),
    endPos: new THREE.Vector3(pos.x, pos.y, pos.z),
    startTarget: controls.target.clone(),
    endTarget: new THREE.Vector3(target.x, target.y, target.z),
    startFov: camera.fov,
    endFov: fov,
    elapsed: 0,
    duration,
  };
}

// Immediately yield automated camera glide when user grabs orbit/zoom/pan
controls.addEventListener('start', () => {
  camTween = null;
  if (activePhotoIdx >= 0) {
    setPhotoGhostOpacity(0);
  }
});

let toastTimer = null;
function showToast(msg) {
  const el = document.getElementById('toast');
  el.textContent = msg;
  el.classList.remove('hidden');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.add('hidden'), 2400);
}

// --- 4. Floating 3D Room Tags ---
const roomLabelsLayer = document.getElementById('room-labels-layer');
const roomTagEls = ROOMS.map((r) => {
  const div = document.createElement('div');
  div.className = 'room-tag-3d';
  div.innerHTML = `<strong>${r.name}</strong><span>${r.area}</span>`;
  div.addEventListener('click', () => focusRoom(r.id));
  roomLabelsLayer.appendChild(div);
  return { room: r, el: div };
});

function updateRoomLabels() {
  const hideLabels =
    currentViewMode === 'walkin' ||
    activePhotoIdx >= 0 ||
    document.body.classList.contains('zen-mode');
  roomLabelsLayer.style.display = hideLabels ? 'none' : 'block';
  if (hideLabels) return;

  const mode = apartment.getWallMode();
  const yLevel = mode === 'cutaway' ? 1.45 : mode === 'auto' ? 2.15 : 2.55;
  const proj = new THREE.Vector3();
  for (const { room, el } of roomTagEls) {
    proj.set(room.labelPos.x, yLevel, room.labelPos.z);
    proj.project(camera);
    if (proj.z > 1) {
      el.style.display = 'none';
      continue;
    }
    const x = (proj.x * 0.5 + 0.5) * window.innerWidth;
    const y = (-proj.y * 0.5 + 0.5) * window.innerHeight;
    el.style.display = 'block';
    el.style.left = `${x}px`;
    el.style.top = `${y}px`;
  }
}

// --- 4b. 3D Photo Spot Pins & Real vs. 3D Ghost Compare ---
const photoPinsLayer = document.getElementById('photo-pins-layer');
const photoGhostOverlay = document.getElementById('photo-ghost-overlay');
const photoCompareCard = document.getElementById('photo-compare-card');
const sliderPhotoGhost = document.getElementById('slider-photo-ghost');
const photoGhostPct = document.getElementById('photo-ghost-pct');

const photoPinEls = PHOTO_SPOTS.map((spot, idx) => {
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'photo-pin-3d';
  btn.title = `${spot.title} — click to match camera & compare real photo`;
  btn.innerHTML = `<span class="photo-pin-num">${spot.id}</span><span>${spot.room}</span>`;
  // Trigger on pointerdown so 60fps OrbitControls damping never drops a click between down & up
  btn.addEventListener('pointerdown', (e) => {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    e.preventDefault();
    e.stopPropagation();
    openPhotoSpot(idx);
  });
  btn.addEventListener('click', (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (activePhotoIdx !== idx) openPhotoSpot(idx);
  });
  photoPinsLayer.appendChild(btn);
  return { spot, idx, el: btn };
});

function syncPhotoShellVisibility() {
  const hideFurnishings = activePhotoIdx >= 0 && photoEmptyShell;
  furnitureGroup.visible = !hideFurnishings;
  if (family.familyGroup) family.familyGroup.visible = !hideFurnishings;
  if (hideFurnishings) selectObject(null);
  const shellBtn = document.getElementById('btn-photo-shell');
  if (shellBtn) {
    shellBtn.classList.toggle('active', photoEmptyShell);
    shellBtn.textContent = photoEmptyShell ? 'Empty Shell' : 'Furnished';
  }
}

function setPhotoGhostOpacity(val) {
  const v = Math.max(0, Math.min(1, Number(val) || 0));
  sliderPhotoGhost.value = String(v);
  photoGhostPct.textContent = `${Math.round(v * 100)}%`;
  if (v <= 0.01 || activePhotoIdx < 0) {
    photoGhostOverlay.classList.add('hidden');
    photoGhostOverlay.style.opacity = '0';
  } else {
    photoGhostOverlay.classList.remove('hidden');
    photoGhostOverlay.style.opacity = String(v);
  }
  const b0 = document.getElementById('btn-photo-0');
  const b50 = document.getElementById('btn-photo-ghost-50');
  const b100 = document.getElementById('btn-photo-100');
  if (b0 && b50 && b100) {
    b0.classList.toggle('active', v <= 0.05);
    b50.classList.toggle('active', v > 0.05 && v < 0.9);
    b100.classList.toggle('active', v >= 0.9);
  }
}

function syncPhotoSelectionUI() {
  photoPinEls.forEach(({ idx, el }) => el.classList.toggle('active', idx === activePhotoIdx));
  document.querySelectorAll('.photo-card-item').forEach((card) => {
    card.classList.toggle('active', Number(card.dataset.photoIdx) === activePhotoIdx);
  });
}

function closePhotoCompare() {
  activePhotoIdx = -1;
  photoCompareCard.classList.add('hidden');
  setPhotoGhostOpacity(0);
  syncPhotoShellVisibility();
  syncPhotoSelectionUI();
}

function openPhotoSpot(idx) {
  const safeIdx = ((idx % PHOTO_SPOTS.length) + PHOTO_SPOTS.length) % PHOTO_SPOTS.length;
  const spot = PHOTO_SPOTS[safeIdx];
  activePhotoIdx = safeIdx;

  // Leave Walk-In smoothly if currently walking
  if (currentViewMode === 'walkin') {
    if (document.pointerLockElement) document.exitPointerLock();
    document.getElementById('fps-hud').classList.add('hidden');
    document.getElementById('studio-drawer').classList.remove('collapsed');
    document.getElementById('btn-expand-drawer').classList.add('hidden');
    controls.enabled = true;
  }

  currentViewMode = 'interior';
  document.querySelectorAll('.view-btn').forEach((b) => {
    b.classList.toggle('active', b.dataset.view === 'interior');
  });

  apartment.setWallMode('full', true);
  syncWallDockLabel();
  syncPhotoShellVisibility();
  if (isMobileScreen()) {
    document.getElementById('studio-drawer')?.classList.add('collapsed');
    document.getElementById('btn-expand-drawer')?.classList.remove('hidden');
  }
  flyCameraTo(spot.camera.pos, spot.camera.target, 0.85, spot.camera.fov || 56);

  document.getElementById('photo-compare-kicker').textContent = `PHOTO #${spot.id} · MATCHED 3D CAMERA`;
  document.getElementById('photo-compare-title').textContent = spot.title;
  document.getElementById('photo-compare-caption').textContent = spot.caption;
  document.getElementById('photo-compare-thumb').src = spot.image;
  photoGhostOverlay.src = spot.image;
  photoCompareCard.classList.remove('hidden');
  setPhotoGhostOpacity(0.45);
  syncPhotoSelectionUI();
  showToast(`Photo #${spot.id} (${spot.room}) — adjust Photo Blend or Empty Shell`);
}

function renderPhotosGrid() {
  const grid = document.getElementById('photos-grid');
  grid.innerHTML = '';
  PHOTO_SPOTS.forEach((spot, idx) => {
    const card = document.createElement('button');
    card.className = 'photo-card-item' + (idx === activePhotoIdx ? ' active' : '');
    card.dataset.photoIdx = String(idx);
    card.innerHTML = `
      <img src="${spot.image}" alt="${spot.title}" loading="lazy" />
      <div class="photo-card-meta">
        <strong>#${spot.id} · ${spot.title}</strong>
        <span>${spot.caption}</span>
      </div>
    `;
    card.addEventListener('click', () => openPhotoSpot(idx));
    grid.appendChild(card);
  });
}
renderPhotosGrid();

function updatePhotoPins() {
  const hidePins =
    !showPhotoPins ||
    currentViewMode === 'walkin' ||
    activePhotoIdx >= 0 ||
    document.body.classList.contains('zen-mode');
  photoPinsLayer.style.display = hidePins ? 'none' : 'block';
  if (hidePins) return;

  const proj = new THREE.Vector3();
  for (const { spot, el } of photoPinEls) {
    proj.set(spot.markerPos.x, 0.72, spot.markerPos.z);
    proj.project(camera);
    if (proj.z > 1) {
      el.style.display = 'none';
      continue;
    }
    const x = (proj.x * 0.5 + 0.5) * window.innerWidth;
    const y = (-proj.y * 0.5 + 0.5) * window.innerHeight;
    el.style.display = 'inline-flex';
    el.style.left = `${x}px`;
    el.style.top = `${y}px`;
  }
}

// --- 5. Furniture & Style Preset Management ---
function clearFurniture() {
  selectObject(null);
  while (furnitureGroup.children.length > 0) {
    const child = furnitureGroup.children[0];
    furnitureGroup.remove(child);
  }
}

function addFurnitureItem(itemData) {
  const mesh = createFurnitureMesh(itemData, effects.tvTexture);
  furnitureGroup.add(mesh);
  effects.syncTvMeshes();
  effects.refreshLightingMeshes();
  return mesh;
}

function applyStylePreset(presetKey, silent = false) {
  const preset = STYLE_PRESETS[presetKey];
  if (!preset) return;

  clearFurniture();
  currentFloorStyle = preset.floorStyle;
  currentWallStyle = preset.wallStyle;
  apartment.setFloorStyle(currentFloorStyle);
  apartment.setWallStyle(currentWallStyle);
  document.getElementById('select-floor-style').value = currentFloorStyle;
  document.getElementById('select-wall-style').value = currentWallStyle;

  for (const item of preset.items) {
    addFurnitureItem(item);
  }

  document.querySelectorAll('[data-style-preset]').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.stylePreset === presetKey);
  });

  saveLocalState();
  if (!silent) showToast(`Applied "${preset.name}" interior style`);
}

// --- 6. Selection, Raycasting & Floor Dragging ---
const raycaster = new THREE.Raycaster();
const pointerNDC = new THREE.Vector2();
const dragFloorPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
const dragIntersect = new THREE.Vector3();
const dragOffset = new THREE.Vector3();

let isDraggingItem = false;
let pointerDownPos = { x: 0, y: 0 };

function getSelectableRoot(obj) {
  let cur = obj;
  while (cur) {
    if (cur.userData && cur.userData.isFurniture) return cur;
    if (cur.userData && cur.userData.doorId) return cur;
    cur = cur.parent;
  }
  return null;
}

function updateSelectionRing() {
  if (!selectedObject || !selectedObject.visible || currentViewMode === 'walkin') {
    selectionRing.visible = false;
    return;
  }
  const box = new THREE.Box3().setFromObject(selectedObject);
  const size = new THREE.Vector3();
  box.getSize(size);
  const radius = Math.max(0.38, Math.max(size.x, size.z) * 0.56);
  selectionRing.scale.setScalar(radius / 0.58);
  selectionRing.position.set(selectedObject.position.x, 0.024, selectedObject.position.z);
  selectionRing.visible = true;
}

function selectObject(obj) {
  selectedObject = obj;
  const bar = document.getElementById('selection-bar');
  if (!obj || currentViewMode === 'walkin') {
    bar.classList.add('hidden');
    selectionRing.visible = false;
    return;
  }

  bar.classList.remove('hidden');
  document.getElementById('sel-name').textContent = obj.userData.name || 'Selected Item';
  document.getElementById('slider-rot').value = obj.rotation.y;

  const isChar = Boolean(obj.userData.isCharacter);
  document.getElementById('btn-sel-dup').style.display = isChar ? 'none' : 'inline-block';
  document.getElementById('btn-sel-del').textContent = isChar ? 'Hide Person' : 'Remove';

  // Render color swatches
  const swWrap = document.getElementById('sel-swatches');
  swWrap.innerHTML = '';
  for (const sw of SWATCH_PALETTE) {
    const b = document.createElement('button');
    b.className = 'swatch-btn' + (obj.userData.color === sw.hex ? ' active' : '');
    b.style.backgroundColor = sw.hex;
    b.title = sw.name;
    b.addEventListener('click', () => {
      obj.userData.color = sw.hex;
      if (obj.userData.primaryMat) {
        obj.userData.primaryMat.color.set(sw.hex);
      }
      if (obj.userData.isRug) {
        // Rebuild rug texture with new primary tint
        const idx = furnitureGroup.children.indexOf(obj);
        if (idx >= 0) {
          const replacement = createFurnitureMesh(
            {
              id: obj.userData.id,
              type: obj.userData.type,
              x: obj.position.x,
              z: obj.position.z,
              rot: obj.rotation.y,
              color: sw.hex,
            },
            effects.tvTexture
          );
          furnitureGroup.remove(obj);
          furnitureGroup.add(replacement);
          selectObject(replacement);
          saveLocalState();
          return;
        }
      }
      selectObject(obj);
      saveLocalState();
    });
    swWrap.appendChild(b);
  }

  updateSelectionRing();
}

function setPointerFromEvent(e) {
  const rect = renderer.domElement.getBoundingClientRect();
  pointerNDC.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
  pointerNDC.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
}

function clampToApartment(x, z) {
  return {
    x: Math.max(0.25, Math.min(12.88, x)),
    z: Math.max(0.22, Math.min(8.92, z)),
  };
}

// --- 7. First-Person Walk-In & Universal Keyboard Nav Controller ---
const walkState = {
  yaw: -Math.PI * 0.75,
  pitch: -0.04,
  eyeHeight: 1.68,
  babyLevel: false,
  keys: {
    forward: false,
    backward: false,
    left: false,
    right: false,
    arrowLeft: false,
    arrowRight: false,
    orbitLeft: false,
    orbitRight: false,
  },
  draggingLook: false,
  lastPointer: { x: 0, y: 0 },
};

function canWalkTo(nx, nz) {
  const radius = 0.22;
  // Outer apartment + loggia boundary check
  if (nx < 0.18 || nx > 12.92 || nz < 0.16 || nz > 8.92) return false;
  // Outside SW Loggia void check (x < 5.77 and z > 7.36)
  if (nx < 5.65 && nz > 7.32) return false;

  // Open doorways (including all 3 Loggia glazed doors) are freely walkable
  for (const d of apartment.doorObjects) {
    if (
      d.isOpen &&
      d.passage &&
      nx >= d.passage.minX &&
      nx <= d.passage.maxX &&
      nz >= d.passage.minZ &&
      nz <= d.passage.maxZ
    ) {
      return true;
    }
  }

  for (const box of apartment.wallColliders) {
    const closestX = Math.max(box.minX, Math.min(nx, box.maxX));
    const closestZ = Math.max(box.minZ, Math.min(nz, box.maxZ));
    const dx = nx - closestX;
    const dz = nz - closestZ;
    if (dx * dx + dz * dz < radius * radius) {
      return false;
    }
  }
  return true;
}

function setViewMode(mode, customStartPos = null) {
  const prevMode = currentViewMode;
  currentViewMode = mode;

  if (mode !== 'interior' && activePhotoIdx >= 0) {
    closePhotoCompare();
  } else if (mode !== 'interior') {
    setPhotoGhostOpacity(0);
  }

  document.querySelectorAll('.view-btn').forEach((b) => {
    b.classList.toggle('active', b.dataset.view === mode);
  });

  const fpsHud = document.getElementById('fps-hud');
  const drawer = document.getElementById('studio-drawer');
  const expandHandle = document.getElementById('btn-expand-drawer');
  if (mode === 'walkin') {
    camTween = null;
    controls.enabled = false;
    selectObject(null);
    apartment.setWallMode('full', true);
    syncWallDockLabel();
    fpsHud.classList.remove('hidden');
    drawer.classList.add('collapsed');
    expandHandle.classList.remove('hidden');

    const startX = customStartPos?.x ?? 9.25;
    const startZ = customStartPos?.z ?? 1.45;
    walkState.eyeHeight = walkState.babyLevel ? 0.78 : 1.68;
    camera.fov = 64;
    camera.updateProjectionMatrix();
    camera.position.set(startX, walkState.eyeHeight, startZ);
    // yaw = Math.PI faces +Z (South) from entrance straight into Kitchen Island & Living Lounge!
    walkState.yaw = customStartPos?.yaw ?? Math.PI + 0.08;
    walkState.pitch = -0.04;
    updateWalkCameraOrientation();
    showToast('Walk-In Mode: W/S walk, Left/Right or Drag look, Dbl-Click floor teleport');
    return;
  }

  // Leaving Walk-In mode
  if (prevMode === 'walkin') {
    if (document.pointerLockElement) document.exitPointerLock();
    if (!isMobileScreen()) {
      drawer.classList.remove('collapsed');
      expandHandle.classList.add('hidden');
    } else {
      drawer.classList.add('collapsed');
      expandHandle.classList.remove('hidden');
    }
  }
  fpsHud.classList.add('hidden');
  controls.enabled = true;

  if (mode === 'dollhouse') {
    apartment.setWallMode('auto', false);
    const ov = getOverviewPreset();
    flyCameraTo(ov.pos, ov.target, 0.9, ov.fov);
  } else if (mode === 'interior') {
    apartment.setWallMode('full', true);
    flyCameraTo(
      { x: 12.15, y: 2.15, z: 8.45 },
      { x: 7.8, y: 1.1, z: 5.2 },
      0.9,
      54
    );
  } else if (mode === 'blueprint') {
    apartment.setWallMode('cutaway', false);
    const bp = getBlueprintPreset();
    flyCameraTo(bp.pos, bp.target, 0.9, bp.fov);
  }
  syncWallDockLabel();
}

function updateWalkCameraOrientation() {
  const euler = new THREE.Euler(walkState.pitch, walkState.yaw, 0, 'YXZ');
  camera.quaternion.setFromEuler(euler);
}

function toggleDoorById(doorId) {
  const d = apartment.doorObjects.find((x) => x.id === doorId);
  if (!d) return;
  d.isOpen = !d.isOpen;
  d.targetAngle = d.isOpen ? d.openAngle : d.closedAngle;
  showToast(`${d.label}: ${d.isOpen ? 'Opened' : 'Closed'}`);
}

function interactInFront() {
  raycaster.setFromCamera(new THREE.Vector2(0, 0), camera);
  const hits = raycaster.intersectObjects(scene.children, true);
  for (const h of hits) {
    if (h.distance > 3.5) break;
    if (h.object.userData?.isTvScreen) {
      const st = effects.getTvState();
      effects.setTvState(!st.tvOn, st.tvChannel);
      syncSmartControlsUI();
      showToast(`OLED TV ${!st.tvOn ? 'ON' : 'OFF'}`);
      return;
    }
    const root = getSelectableRoot(h.object);
    if (root?.userData?.doorId) {
      toggleDoorById(root.userData.doorId);
      return;
    }
  }
  // Check proximity to bathroom shower
  if (camera.position.distanceTo(new THREE.Vector3(12.1, 1.6, 5.0)) < 2.5) {
    effects.setShowerState(!effects.isShowerOn());
    syncSmartControlsUI();
    showToast(`Spa Rain Shower ${effects.isShowerOn() ? 'ON' : 'OFF'}`);
  }
}

// --- 8. Pointer & Keyboard Event Listeners ---
function setInteractionMode(mode) {
  interactionMode = mode;
  const btn = document.getElementById('btn-nav-mode');
  if (btn) {
    const isMove = mode === 'move';
    btn.classList.toggle('move-active', isMove);
    btn.querySelector('span').textContent = isMove ? 'Move Items' : 'Navigate';
  }
}

const activePointers = new Set();
let multiTouchGesture = false;

renderer.domElement.addEventListener('pointerdown', (e) => {
  activePointers.add(e.pointerId);
  if (activePointers.size > 1) {
    multiTouchGesture = true;
    walkState.draggingLook = false;
    if (isDraggingItem) {
      isDraggingItem = false;
      controls.enabled = true;
    }
    return;
  }

  pointerDownPos = { x: e.clientX, y: e.clientY };

  if (currentViewMode === 'walkin') {
    walkState.draggingLook = true;
    walkState.lastPointer = { x: e.clientX, y: e.clientY };
    return;
  }

  if (e.button !== 0) return;
  camTween = null;

  setPointerFromEvent(e);
  raycaster.setFromCamera(pointerNDC, camera);

  const interactables = [...furnitureGroup.children, ...Object.values(family.members)];
  const hits = raycaster.intersectObjects(interactables, true);

  if (hits.length > 0) {
    const picked = getSelectableRoot(hits[0].object);
    // In Navigate mode, left-drag ALWAYS orbits unless grabbing the already-selected piece!
    const shouldDrag =
      picked &&
      picked.visible &&
      (interactionMode === 'move' || picked === selectedObject);
    if (shouldDrag) {
      selectObject(picked);
      if (raycaster.ray.intersectPlane(dragFloorPlane, dragIntersect)) {
        dragOffset.set(picked.position.x - dragIntersect.x, 0, picked.position.z - dragIntersect.z);
        isDraggingItem = true;
        controls.enabled = false;
      }
    }
  }
});

window.addEventListener('pointermove', (e) => {
  if (currentViewMode === 'walkin') {
    if (document.pointerLockElement === renderer.domElement) {
      walkState.yaw -= e.movementX * 0.0022;
      walkState.pitch = Math.max(-1.25, Math.min(1.15, walkState.pitch - e.movementY * 0.0022));
      updateWalkCameraOrientation();
    } else if (walkState.draggingLook) {
      const dx = e.clientX - walkState.lastPointer.x;
      const dy = e.clientY - walkState.lastPointer.y;
      walkState.lastPointer = { x: e.clientX, y: e.clientY };
      walkState.yaw -= dx * 0.0042;
      walkState.pitch = Math.max(-1.25, Math.min(1.15, walkState.pitch - dy * 0.0042));
      updateWalkCameraOrientation();
    }
    return;
  }

  if (!isDraggingItem || !selectedObject) return;
  setPointerFromEvent(e);
  raycaster.setFromCamera(pointerNDC, camera);
  if (raycaster.ray.intersectPlane(dragFloorPlane, dragIntersect)) {
    const clamped = clampToApartment(dragIntersect.x + dragOffset.x, dragIntersect.z + dragOffset.z);
    selectedObject.position.set(clamped.x, 0, clamped.z);
    updateSelectionRing();
  }
});

window.addEventListener('pointercancel', (e) => {
  activePointers.delete(e.pointerId);
  if (activePointers.size === 0) multiTouchGesture = false;
});

window.addEventListener('pointerup', (e) => {
  activePointers.delete(e.pointerId);
  if (multiTouchGesture) {
    if (activePointers.size === 0) multiTouchGesture = false;
    isDraggingItem = false;
    walkState.draggingLook = false;
    if (currentViewMode !== 'walkin') controls.enabled = true;
    return;
  }

  if (currentViewMode === 'walkin') {
    walkState.draggingLook = false;
    const moved = Math.hypot(e.clientX - pointerDownPos.x, e.clientY - pointerDownPos.y);
    if (moved < 5) {
      // Allow clicking doors, TV, or shower directly in Walk-In view!
      setPointerFromEvent(e);
      raycaster.setFromCamera(pointerNDC, camera);
      const hits = raycaster.intersectObjects(scene.children, true);
      for (const h of hits) {
        if (h.distance > 4.5) break;
        if (h.object.userData?.isTvScreen) {
          const st = effects.getTvState();
          effects.setTvState(!st.tvOn, st.tvChannel);
          syncSmartControlsUI();
          showToast(`OLED TV ${!st.tvOn ? 'ON' : 'OFF'}`);
          break;
        }
        const r = getSelectableRoot(h.object);
        if (r?.userData?.doorId) {
          toggleDoorById(r.userData.doorId);
          break;
        }
      }
    }
    return;
  }

  if (isDraggingItem) {
    isDraggingItem = false;
    controls.enabled = true;
    saveLocalState();
    return;
  }

  // Click without drag: toggle door/TV or select furniture/family item (else deselect)
  const moved = Math.hypot(e.clientX - pointerDownPos.x, e.clientY - pointerDownPos.y);
  if (moved < 5 && e.target === renderer.domElement) {
    setPointerFromEvent(e);
    raycaster.setFromCamera(pointerNDC, camera);
    const allHits = raycaster.intersectObjects(scene.children, true);
    for (const h of allHits) {
      if (h.object.userData?.isTvScreen) {
        const st = effects.getTvState();
        effects.setTvState(!st.tvOn, st.tvChannel);
        syncSmartControlsUI();
        showToast(`OLED TV ${!st.tvOn ? 'ON' : 'OFF'}`);
        return;
      }
      const root = getSelectableRoot(h.object);
      if (root?.userData?.doorId) {
        toggleDoorById(root.userData.doorId);
        return;
      }
      if (root?.userData?.isFurniture || root?.userData?.isCharacter) {
        selectObject(root);
        return;
      }
    }
    selectObject(null);
  }
});

renderer.domElement.addEventListener('dblclick', (e) => {
  setPointerFromEvent(e);
  raycaster.setFromCamera(pointerNDC, camera);
  const floorHits = raycaster.intersectObjects(apartment.floorPlanes, false);

  if (currentViewMode === 'walkin') {
    if (floorHits.length > 0) {
      const p = floorHits[0].point;
      const clamped = clampToApartment(p.x, p.z);
      if (canWalkTo(clamped.x, clamped.z)) {
        camera.position.set(clamped.x, walkState.eyeHeight, clamped.z);
        showToast('Moved to floor spot');
      } else {
        camera.position.set(clamped.x, walkState.eyeHeight, clamped.z);
      }
    }
    return;
  }

  if (floorHits.length > 0) {
    const p = floorHits[0].point;
    const offset = camera.position.clone().sub(controls.target);
    const maxOffsetLen = Math.min(offset.length(), 7.5);
    offset.normalize().multiplyScalar(Math.max(3.0, maxOffsetLen));
    const newTarget = { x: p.x, y: 0.72, z: p.z };
    const newPos = {
      x: newTarget.x + offset.x,
      y: Math.max(2.2, Math.min(10.5, newTarget.y + offset.y)),
      z: newTarget.z + offset.z,
    };
    flyCameraTo(newPos, newTarget, 0.7, camera.fov);
  }
});

window.addEventListener('keydown', (e) => {
  if (e.target.tagName === 'INPUT' || e.target.tagName === 'SELECT') return;

  const code = e.code;
  if (code === 'KeyW' || code === 'ArrowUp') walkState.keys.forward = true;
  if (code === 'KeyS' || code === 'ArrowDown') walkState.keys.backward = true;
  if (code === 'KeyA') walkState.keys.left = true;
  if (code === 'KeyD') walkState.keys.right = true;
  if (code === 'ArrowLeft') walkState.keys.arrowLeft = true;
  if (code === 'ArrowRight') walkState.keys.arrowRight = true;

  if (code === 'KeyH') {
    document.body.classList.toggle('zen-mode');
    showToast(document.body.classList.contains('zen-mode') ? 'Zen Cinema Mode ON (Press H to exit)' : 'Studio UI Restored');
  }

  if (currentViewMode === 'walkin') {
    if (code === 'KeyC') {
      walkState.babyLevel = !walkState.babyLevel;
      showToast(walkState.babyLevel ? 'Baby Eye-Level View (0.78 m)' : 'Adult Eye-Level View (1.68 m)');
    } else if (code === 'KeyE') {
      interactInFront();
    } else if (code === 'Escape') {
      setViewMode('dollhouse');
    }
    return;
  }

  if (code === 'KeyM') {
    const next = interactionMode === 'navigate' ? 'move' : 'navigate';
    setInteractionMode(next);
    showToast(next === 'move' ? 'Move Items Mode: Drag any furniture directly' : 'Navigate Mode: Drag orbits camera · Click selects');
    return;
  }

  if (selectedObject) {
    if (code === 'KeyQ') {
      selectedObject.rotation.y -= Math.PI / 8;
      document.getElementById('slider-rot').value = selectedObject.rotation.y;
      saveLocalState();
    } else if (code === 'KeyE' || code === 'KeyR') {
      selectedObject.rotation.y += Math.PI / 8;
      document.getElementById('slider-rot').value = selectedObject.rotation.y;
      saveLocalState();
    } else if (code === 'Delete' || code === 'Backspace') {
      removeSelectedObject();
    } else if (code === 'Escape') {
      selectObject(null);
    }
  } else {
    if (code === 'KeyQ') walkState.keys.orbitLeft = true;
    if (code === 'KeyE') walkState.keys.orbitRight = true;
    if (code === 'KeyR') setViewMode('dollhouse');
  }
});

window.addEventListener('keyup', (e) => {
  const code = e.code;
  if (code === 'KeyW' || code === 'ArrowUp') walkState.keys.forward = false;
  if (code === 'KeyS' || code === 'ArrowDown') walkState.keys.backward = false;
  if (code === 'KeyA') walkState.keys.left = false;
  if (code === 'KeyD') walkState.keys.right = false;
  if (code === 'ArrowLeft') walkState.keys.arrowLeft = false;
  if (code === 'ArrowRight') walkState.keys.arrowRight = false;
  if (code === 'KeyQ') walkState.keys.orbitLeft = false;
  if (code === 'KeyE') walkState.keys.orbitRight = false;
});

// Touch / Trackpad D-Pad buttons in Walk-In HUD
document.querySelectorAll('.fps-dpad button').forEach((btn) => {
  const dir = btn.dataset.move;
  const start = (ev) => { ev.preventDefault(); walkState.keys[dir] = true; };
  const stop = () => { walkState.keys[dir] = false; };
  btn.addEventListener('pointerdown', start);
  btn.addEventListener('pointerup', stop);
  btn.addEventListener('pointerleave', stop);
});

// --- 9. UI Controls Wiring ---
// View mode buttons
document.querySelectorAll('.view-btn').forEach((btn) => {
  btn.addEventListener('click', () => setViewMode(btn.dataset.view));
});
document.getElementById('btn-exit-fps').addEventListener('click', () => setViewMode('dollhouse'));

// Room presets
function focusRoom(roomId) {
  document.querySelectorAll('.room-chip').forEach((c) => {
    c.classList.toggle('active', c.dataset.room === roomId);
  });

  if (roomId === 'overview') {
    setViewMode('dollhouse');
    return;
  }

  const room = ROOMS.find((r) => r.id === roomId);
  if (!room) return;

  if (currentViewMode === 'walkin') {
    const cx = (room.bounds.x1 + room.bounds.x2) / 2;
    const cz = (room.bounds.z1 + room.bounds.z2) / 2;
    camera.position.set(cx, walkState.eyeHeight, cz);
    showToast(`Walked into ${room.name}`);
    return;
  }

  flyCameraTo(room.cameraPreset.pos, room.cameraPreset.target, 0.9, 52);
}

document.querySelectorAll('.room-chip').forEach((chip) => {
  chip.addEventListener('click', () => focusRoom(chip.dataset.room));
});

// Drawer Tabs & Collapse
document.querySelectorAll('.drawer-tab').forEach((tab) => {
  tab.addEventListener('click', () => {
    document.querySelectorAll('.drawer-tab').forEach((t) => t.classList.toggle('active', t === tab));
    document.querySelectorAll('.tab-pane').forEach((p) => {
      p.classList.toggle('active', p.id === `tab-${tab.dataset.tab}`);
    });
  });
});

const drawerEl = document.getElementById('studio-drawer');
const expandBtn = document.getElementById('btn-expand-drawer');
document.getElementById('btn-collapse-drawer').addEventListener('click', () => {
  drawerEl.classList.add('collapsed');
  expandBtn.classList.remove('hidden');
});
expandBtn.addEventListener('click', () => {
  drawerEl.classList.remove('collapsed');
  expandBtn.classList.add('hidden');
});

document.getElementById('btn-zen').addEventListener('click', () => {
  document.body.classList.toggle('zen-mode');
});

// Style Presets, Floor & Wall Finishes
document.querySelectorAll('[data-style-preset]').forEach((btn) => {
  btn.addEventListener('click', () => applyStylePreset(btn.dataset.stylePreset));
});

document.getElementById('select-floor-style').addEventListener('change', (e) => {
  currentFloorStyle = e.target.value;
  apartment.setFloorStyle(currentFloorStyle);
  saveLocalState();
});

document.getElementById('select-wall-style').addEventListener('change', (e) => {
  currentWallStyle = e.target.value;
  apartment.setWallStyle(currentWallStyle);
  saveLocalState();
});

// Catalog Rendering & Spawning
function renderCatalog() {
  const catWrap = document.getElementById('catalog-categories');
  catWrap.innerHTML = '';
  for (const cat of CATALOG_CATEGORIES) {
    const b = document.createElement('button');
    b.className = 'cat-pill' + (activeCategory === cat.id ? ' active' : '');
    b.textContent = cat.label;
    b.addEventListener('click', () => {
      activeCategory = cat.id;
      renderCatalog();
    });
    catWrap.appendChild(b);
  }

  const listWrap = document.getElementById('catalog-list');
  listWrap.innerHTML = '';
  const filtered = CATALOG_ITEMS.filter((i) => activeCategory === 'all' || i.category === activeCategory);

  for (const item of filtered) {
    const card = document.createElement('button');
    card.className = 'catalog-item';
    card.innerHTML = `
      <div class="cat-swatch-row">
        <span class="cat-dot" style="background:${item.defaultColor}"></span>
        <span class="cat-add">+ Place</span>
      </div>
      <strong>${item.name}</strong>
      <small>${item.dims}</small>
    `;
    card.addEventListener('click', () => {
      // Spawn near camera target or room center
      const defRoom = ROOMS.find((r) => r.id === item.defaultRoom);
      let sx = controls.target.x + (Math.random() - 0.5) * 0.6;
      let sz = controls.target.z + (Math.random() - 0.5) * 0.6;
      if (sx < 0.4 || sx > 12.6 || sz < 0.4 || sz > 8.6) {
        sx = defRoom ? defRoom.labelPos.x : 8.8;
        sz = defRoom ? defRoom.labelPos.z : 7.2;
      }
      const clamped = clampToApartment(sx, sz);
      const mesh = addFurnitureItem({
        type: item.type,
        x: clamped.x,
        z: clamped.z,
        rot: 0,
        color: item.defaultColor,
      });
      selectObject(mesh);
      saveLocalState();
      showToast(`Placed ${item.name} — drag to position`);
    });
    listWrap.appendChild(card);
  }
}
renderCatalog();

// Selection Inspector Actions
document.getElementById('btn-sel-deselect').addEventListener('click', () => selectObject(null));

document.getElementById('btn-rot-left').addEventListener('click', () => {
  if (!selectedObject) return;
  selectedObject.rotation.y -= Math.PI / 4;
  document.getElementById('slider-rot').value = selectedObject.rotation.y;
  saveLocalState();
});

document.getElementById('btn-rot-right').addEventListener('click', () => {
  if (!selectedObject) return;
  selectedObject.rotation.y += Math.PI / 4;
  document.getElementById('slider-rot').value = selectedObject.rotation.y;
  saveLocalState();
});

document.getElementById('slider-rot').addEventListener('input', (e) => {
  if (!selectedObject) return;
  selectedObject.rotation.y = parseFloat(e.target.value);
  saveLocalState();
});

document.getElementById('btn-sel-dup').addEventListener('click', () => {
  if (!selectedObject || selectedObject.userData.isCharacter) return;
  const clamped = clampToApartment(selectedObject.position.x + 0.55, selectedObject.position.z + 0.45);
  const dup = addFurnitureItem({
    type: selectedObject.userData.type,
    x: clamped.x,
    z: clamped.z,
    rot: selectedObject.rotation.y,
    color: selectedObject.userData.color,
  });
  selectObject(dup);
  saveLocalState();
  showToast(`Duplicated ${dup.userData.name}`);
});

function removeSelectedObject() {
  if (!selectedObject) return;
  if (selectedObject.userData.isCharacter) {
    selectedObject.visible = false;
    syncFamilyUI();
    selectObject(null);
    saveLocalState();
    return;
  }
  const name = selectedObject.userData.name;
  furnitureGroup.remove(selectedObject);
  selectObject(null);
  effects.syncTvMeshes();
  effects.refreshLightingMeshes();
  saveLocalState();
  showToast(`Removed ${name}`);
}

document.getElementById('btn-sel-del').addEventListener('click', removeSelectedObject);

// Family Controls (Sunaina, Sahil & Baby)
function syncFamilyUI() {
  for (const key of ['sunaina', 'sahil', 'baby']) {
    const m = family.members[key];
    document.getElementById(`toggle-${key}`).checked = m.visible;
    const sel = document.querySelector(`[data-pose-for="${key}"]`);
    if (sel) sel.value = m.userData.pose;
  }
  const anyVisible = Object.values(family.members).some((m) => m.visible);
  const dockFam = document.getElementById('dock-family');
  dockFam.classList.toggle('active', anyVisible);
}

for (const key of ['sunaina', 'sahil', 'baby']) {
  document.getElementById(`toggle-${key}`).addEventListener('change', (e) => {
    family.members[key].visible = e.target.checked;
    syncFamilyUI();
    saveLocalState();
  });
}

document.querySelectorAll('[data-pose-for]').forEach((sel) => {
  sel.addEventListener('change', (e) => {
    family.applyPose(sel.dataset.poseFor, e.target.value);
    saveLocalState();
  });
});

document.querySelectorAll('[data-focus-person]').forEach((btn) => {
  btn.addEventListener('click', () => {
    const key = btn.dataset.focusPerson;
    const m = family.members[key];
    m.visible = true;
    syncFamilyUI();
    selectObject(m);
    flyCameraTo(
      { x: m.position.x + 1.8, y: 2.1, z: m.position.z + 2.1 },
      { x: m.position.x, y: 1.0, z: m.position.z },
      0.85,
      48
    );
  });
});

document.getElementById('toggle-name-badges').addEventListener('change', (e) => {
  family.setBadgesVisible(e.target.checked);
});

document.querySelectorAll('[data-family-scene]').forEach((btn) => {
  btn.addEventListener('click', () => {
    const key = btn.dataset.familyScene;
    family.applyFamilyScene(key);
    syncFamilyUI();
    saveLocalState();
    const targetRoom =
      key === 'living-evening'
        ? 'raum1'
        : key === 'kitchen-morning'
        ? 'kueche'
        : key === 'nursery-bedtime'
        ? 'raum2'
        : 'loggia';
    focusRoom(targetRoom);
    showToast('Updated Sunaina, Sahil & Baby scene');
  });
});

// Smart Home Controls (Time of Day, Lights, OLED TV, Spa Rain Shower, Doors, Audio)
document.querySelectorAll('[data-tod]').forEach((btn) => {
  btn.addEventListener('click', () => {
    effects.setTimeOfDay(btn.dataset.tod);
    document.querySelectorAll('[data-tod]').forEach((b) => b.classList.toggle('active', b === btn));
  });
});

function renderRoomLightSwitches() {
  const wrap = document.getElementById('room-lights-list');
  wrap.innerHTML = '';
  const states = effects.getRoomStates();
  for (const r of ROOMS) {
    const isOn = Boolean(states[r.id]);
    const b = document.createElement('button');
    b.className = 'room-light-btn' + (isOn ? ' on' : '');
    b.innerHTML = `<span>${r.name}</span><strong>${isOn ? 'ON' : 'OFF'}</strong>`;
    b.addEventListener('click', () => {
      effects.setRoomLight(r.id, !isOn);
      syncSmartControlsUI();
    });
    wrap.appendChild(b);
  }
}

function syncWallDockLabel() {
  const mode = apartment.getWallMode();
  const btn = document.getElementById('dock-walls');
  btn.classList.toggle('active', mode !== 'cutaway');
  btn.querySelector('span').textContent =
    mode === 'auto'
      ? 'Walls: Auto Smart'
      : mode === 'full'
      ? 'Walls: Full 2.8m'
      : 'Walls: Low 1.1m';
}

function syncSmartControlsUI() {
  renderRoomLightSwitches();
  const states = effects.getRoomStates();
  const anyLight = Object.values(states).some(Boolean);
  const dockLights = document.getElementById('dock-lights');
  dockLights.classList.toggle('active', anyLight);
  dockLights.lastElementChild.textContent = anyLight ? 'Lights ON' : 'Lights OFF';

  const tv = effects.getTvState();
  document.getElementById('toggle-tv').checked = tv.tvOn;
  document.getElementById('tv-channel-label').textContent = tv.tvOn ? tv.channelName : 'Standby (Off)';
  const dockTv = document.getElementById('dock-tv');
  dockTv.classList.toggle('active', tv.tvOn);
  dockTv.lastElementChild.textContent = tv.tvOn ? 'TV ON' : 'TV OFF';

  const shOn = effects.isShowerOn();
  document.getElementById('toggle-shower').checked = shOn;
  const dockShower = document.getElementById('dock-shower');
  dockShower.classList.toggle('active', shOn);
  dockShower.lastElementChild.textContent = shOn ? 'Shower ON' : 'Shower OFF';
}

document.getElementById('btn-lights-all-on').addEventListener('click', () => {
  effects.setAllLights(true);
  syncSmartControlsUI();
});
document.getElementById('btn-lights-all-off').addEventListener('click', () => {
  effects.setAllLights(false);
  syncSmartControlsUI();
});
document.getElementById('slider-brightness').addEventListener('input', (e) => {
  effects.setBrightness(parseFloat(e.target.value));
});

document.getElementById('toggle-tv').addEventListener('change', (e) => {
  effects.setTvState(e.target.checked);
  syncSmartControlsUI();
});
document.getElementById('btn-tv-channel').addEventListener('click', () => {
  const st = effects.getTvState();
  effects.setTvState(true, st.tvChannel + 1);
  syncSmartControlsUI();
  showToast(`TV Channel: ${effects.getTvState().channelName}`);
});
document.getElementById('btn-focus-tv').addEventListener('click', () => {
  effects.setTvState(true);
  syncSmartControlsUI();
  flyCameraTo({ x: 9.25, y: 1.55, z: 6.75 }, { x: 9.25, y: 1.02, z: 8.8 }, 0.85, 48);
});

document.getElementById('toggle-shower').addEventListener('change', (e) => {
  effects.setShowerState(e.target.checked);
  syncSmartControlsUI();
  if (e.target.checked) showToast('Spa Rain Shower & Steam ON');
});
document.getElementById('btn-focus-shower').addEventListener('click', () => {
  effects.setShowerState(true);
  syncSmartControlsUI();
  apartment.setWallMode('full', false);
  syncWallDockLabel();
  flyCameraTo({ x: 12.05, y: 1.72, z: 2.85 }, { x: 12.18, y: 1.15, z: 5.25 }, 0.9, 54);
});

document.getElementById('toggle-audio').addEventListener('change', (e) => {
  effects.setAudioEnabled(e.target.checked);
  showToast(e.target.checked ? 'Ambient Home Soundscape Enabled' : 'Audio Muted');
});

document.getElementById('btn-doors-open').addEventListener('click', () => {
  for (const d of apartment.doorObjects) {
    d.isOpen = true;
    d.targetAngle = d.openAngle;
  }
  showToast('All Apartment Doors Opened');
});
document.getElementById('btn-doors-close').addEventListener('click', () => {
  for (const d of apartment.doorObjects) {
    d.isOpen = false;
    d.targetAngle = d.closedAngle;
  }
  showToast('All Apartment Doors Closed');
});

// Bottom Quick Dock Buttons
document.getElementById('dock-lights').addEventListener('click', () => {
  const anyOn = Object.values(effects.getRoomStates()).some(Boolean);
  effects.setAllLights(!anyOn);
  syncSmartControlsUI();
});
document.getElementById('dock-tv').addEventListener('click', () => {
  const st = effects.getTvState();
  effects.setTvState(!st.tvOn, st.tvChannel);
  syncSmartControlsUI();
});
document.getElementById('dock-shower').addEventListener('click', () => {
  const next = !effects.isShowerOn();
  effects.setShowerState(next);
  syncSmartControlsUI();
  if (next) showToast('Rain Shower ON (click Bad · Spa Shower to view up close)');
});
document.getElementById('dock-family').addEventListener('click', () => {
  const anyVis = Object.values(family.members).some((m) => m.visible);
  for (const m of Object.values(family.members)) m.visible = !anyVis;
  syncFamilyUI();
  saveLocalState();
});
document.getElementById('dock-walls').addEventListener('click', () => {
  const cur = apartment.getWallMode();
  const next = cur === 'auto' ? 'cutaway' : cur === 'cutaway' ? 'full' : 'auto';
  apartment.setWallMode(next, currentViewMode === 'interior');
  syncWallDockLabel();
});

// Top Header Nav-Mode, Photo Pins, On-Screen Camera Pad & Photo Compare Card
document.getElementById('btn-nav-mode').addEventListener('click', () => {
  const next = interactionMode === 'navigate' ? 'move' : 'navigate';
  setInteractionMode(next);
  showToast(next === 'move' ? 'Move Items Mode: Drag any piece freely' : 'Navigate Mode: Drag orbits camera · Click selects');
});

document.getElementById('btn-toggle-photos').addEventListener('click', (e) => {
  if (currentViewMode === 'walkin' || activePhotoIdx >= 0) {
    closePhotoCompare();
    showPhotoPins = true;
    e.currentTarget.classList.add('active');
    setViewMode('dollhouse');
    showToast('3D Photo Pins ON — click any 01–09 pin on the apartment');
    return;
  }
  showPhotoPins = !showPhotoPins;
  e.currentTarget.classList.toggle('active', showPhotoPins);
  if (showPhotoPins && !isMobileScreen()) {
    document.querySelector('[data-tab="photos"]')?.click();
    document.getElementById('studio-drawer')?.classList.remove('collapsed');
    document.getElementById('btn-expand-drawer')?.classList.add('hidden');
  }
  updatePhotoPins();
  showToast(showPhotoPins ? '3D Photo Pins ON — click any 01–09 pin' : '3D Photo Pins Hidden');
});

document.getElementById('slider-photo-ghost').addEventListener('input', (e) => {
  setPhotoGhostOpacity(parseFloat(e.target.value));
});
document.getElementById('btn-photo-0').addEventListener('click', () => {
  setPhotoGhostOpacity(0);
});
document.getElementById('btn-photo-ghost-50').addEventListener('click', () => {
  setPhotoGhostOpacity(0.5);
});
document.getElementById('btn-photo-100').addEventListener('click', () => {
  setPhotoGhostOpacity(1);
});
document.getElementById('btn-photo-shell').addEventListener('click', () => {
  photoEmptyShell = !photoEmptyShell;
  syncPhotoShellVisibility();
  showToast(photoEmptyShell ? 'Showing Empty Apartment Shell' : 'Showing Placed Furniture & Family');
});
document.getElementById('btn-photo-prev').addEventListener('click', () => {
  openPhotoSpot(activePhotoIdx - 1);
});
document.getElementById('btn-photo-next').addEventListener('click', () => {
  openPhotoSpot(activePhotoIdx + 1);
});
document.getElementById('btn-photo-close').addEventListener('click', closePhotoCompare);

function zoomCameraStep(factor) {
  if (currentViewMode === 'walkin') return;
  const offset = camera.position.clone().sub(controls.target);
  const newLen = Math.max(controls.minDistance, Math.min(controls.maxDistance, offset.length() * factor));
  offset.setLength(newLen);
  const endPos = controls.target.clone().add(offset);
  flyCameraTo(endPos, controls.target, 0.3, camera.fov);
}

document.getElementById('cam-zoom-in').addEventListener('click', () => zoomCameraStep(0.76));
document.getElementById('cam-zoom-out').addEventListener('click', () => zoomCameraStep(1.3));
document.getElementById('cam-rot-left').addEventListener('click', () => {
  if (currentViewMode === 'walkin') {
    walkState.yaw += Math.PI / 4;
    updateWalkCameraOrientation();
    return;
  }
  const offset = camera.position.clone().sub(controls.target);
  offset.applyAxisAngle(new THREE.Vector3(0, 1, 0), Math.PI / 4);
  flyCameraTo(controls.target.clone().add(offset), controls.target, 0.45, camera.fov);
});
document.getElementById('cam-reset').addEventListener('click', () => {
  closePhotoCompare();
  setViewMode('dollhouse');
});
document.getElementById('cam-walk-here').addEventListener('click', () => {
  const clamped = clampToApartment(controls.target.x, controls.target.z);
  const dirX = controls.target.x - camera.position.x;
  const dirZ = controls.target.z - camera.position.z;
  const yaw = Math.atan2(-dirX, -dirZ);
  setViewMode('walkin', { x: clamped.x, z: clamped.z, yaw });
});

// --- 10. Live Floorplan Mini-Map Radar ---
const mmCanvas = document.getElementById('minimap-canvas');
const mmCtx = mmCanvas.getContext('2d');
const MM_SCALE = 17.0;
const MM_OX = 14;
const MM_OZ = 12;

function drawMiniMap() {
  const w = mmCanvas.width;
  const h = mmCanvas.height;
  mmCtx.clearRect(0, 0, w, h);

  // Room fills
  for (const r of ROOMS) {
    const x = MM_OX + r.bounds.x1 * MM_SCALE;
    const y = MM_OZ + r.bounds.z1 * MM_SCALE;
    const rw = (r.bounds.x2 - r.bounds.x1) * MM_SCALE;
    const rh = (r.bounds.z2 - r.bounds.z1) * MM_SCALE;
    mmCtx.fillStyle = r.id === 'loggia' ? 'rgba(182, 145, 98, 0.22)' : 'rgba(245, 238, 226, 0.1)';
    mmCtx.fillRect(x, y, rw, rh);
  }

  // Architectural walls
  mmCtx.fillStyle = 'rgba(242, 234, 218, 0.78)';
  for (const seg of WALL_SEGMENTS) {
    const len = seg.end - seg.start;
    const x = MM_OX + (seg.axis === 'x' ? seg.start : seg.pos - seg.thickness / 2) * MM_SCALE;
    const y = MM_OZ + (seg.axis === 'x' ? seg.pos - seg.thickness / 2 : seg.start) * MM_SCALE;
    const sw = (seg.axis === 'x' ? len : seg.thickness) * MM_SCALE;
    const sh = (seg.axis === 'x' ? seg.thickness : len) * MM_SCALE;
    mmCtx.fillRect(x, y, Math.max(1.5, sw), Math.max(1.5, sh));
  }

  // Furniture dots
  mmCtx.fillStyle = 'rgba(212, 175, 122, 0.45)';
  for (const f of furnitureGroup.children) {
    mmCtx.fillRect(MM_OX + f.position.x * MM_SCALE - 2, MM_OZ + f.position.z * MM_SCALE - 2, 4, 4);
  }

  // Family Member Pins
  const famColors = { sunaina: '#f08c73', sahil: '#89b896', baby: '#ffe09e' };
  for (const [k, m] of Object.entries(family.members)) {
    if (!m.visible) continue;
    mmCtx.fillStyle = famColors[k];
    mmCtx.beginPath();
    mmCtx.arc(MM_OX + m.position.x * MM_SCALE, MM_OZ + m.position.z * MM_SCALE, 3.8, 0, Math.PI * 2);
    mmCtx.fill();
  }

  // Active Camera Position & Viewing Cone
  const dir = new THREE.Vector3();
  camera.getWorldDirection(dir);
  const camX = MM_OX + THREE.MathUtils.clamp(camera.position.x, -0.5, 13.6) * MM_SCALE;
  const camY = MM_OZ + THREE.MathUtils.clamp(camera.position.z, -0.5, 9.5) * MM_SCALE;
  const angle = Math.atan2(dir.z, dir.x);

  mmCtx.fillStyle = 'rgba(232, 199, 150, 0.24)';
  mmCtx.beginPath();
  mmCtx.moveTo(camX, camY);
  mmCtx.arc(camX, camY, 22, angle - 0.45, angle + 0.45);
  mmCtx.closePath();
  mmCtx.fill();

  mmCtx.fillStyle = '#e8c796';
  mmCtx.beginPath();
  mmCtx.arc(camX, camY, 3.8, 0, Math.PI * 2);
  mmCtx.fill();
}

mmCanvas.addEventListener('click', (e) => {
  const rect = mmCanvas.getBoundingClientRect();
  const wx = (e.clientX - rect.left - MM_OX) / MM_SCALE;
  const wz = (e.clientY - rect.top - MM_OZ) / MM_SCALE;
  const clamped = clampToApartment(wx, wz);

  if (currentViewMode === 'walkin') {
    camera.position.set(clamped.x, walkState.eyeHeight, clamped.z);
    showToast('Teleported in Walk-In View');
  } else {
    flyCameraTo(
      { x: clamped.x + 2.8, y: camera.position.y, z: clamped.z + 3.2 },
      { x: clamped.x, y: 0.8, z: clamped.z },
      0.75,
      camera.fov
    );
  }
});

// --- 11. Modals & Persistence (Local + Shared Cloud Server) ---
document.getElementById('btn-toggle-plan').addEventListener('click', () => {
  document.getElementById('modal-floorplan').classList.remove('hidden');
});
document.getElementById('btn-open-saves').addEventListener('click', () => {
  document.getElementById('modal-saves').classList.remove('hidden');
  loadCloudLayoutsList();
});
document.querySelectorAll('[data-close-modal]').forEach((btn) => {
  btn.addEventListener('click', () => {
    document.getElementById(btn.dataset.closeModal).classList.add('hidden');
  });
});
document.querySelectorAll('.modal-backdrop').forEach((bd) => {
  bd.addEventListener('click', (e) => {
    if (e.target === bd) bd.classList.add('hidden');
  });
});

function serializeFullHomeState() {
  return {
    version: 1,
    floorStyle: currentFloorStyle,
    wallStyle: currentWallStyle,
    timeOfDay: effects.getTimeOfDay(),
    items: furnitureGroup.children.map((m) => ({
      id: m.userData.id,
      type: m.userData.type,
      x: +m.position.x.toFixed(3),
      z: +m.position.z.toFixed(3),
      rot: +m.rotation.y.toFixed(3),
      color: m.userData.color,
    })),
    family: family.serialize(),
  };
}

function restoreFullHomeState(state) {
  if (!state || !Array.isArray(state.items)) return;
  clearFurniture();
  currentFloorStyle = state.floorStyle || 'natural-oak';
  currentWallStyle = state.wallStyle || 'gallery-alabaster';
  apartment.setFloorStyle(currentFloorStyle);
  apartment.setWallStyle(currentWallStyle);
  document.getElementById('select-floor-style').value = currentFloorStyle;
  document.getElementById('select-wall-style').value = currentWallStyle;

  if (state.timeOfDay) {
    effects.setTimeOfDay(state.timeOfDay);
    document.querySelectorAll('[data-tod]').forEach((b) => {
      b.classList.toggle('active', b.dataset.tod === state.timeOfDay);
    });
  }

  for (const item of state.items) {
    addFurnitureItem(item);
  }
  if (state.family) {
    family.restore(state.family);
    syncFamilyUI();
  }
  saveLocalState();
}

const LOCAL_KEY = 'susa_home_3d_state_v2';
const SAVED_LAYOUTS_KEY = 'susa_home_3d_saved_layouts_v1';
const IS_LOCAL_DEV_HOST =
  location.hostname === '127.0.0.1' ||
  location.hostname === 'localhost' ||
  location.hostname === '[::1]';
let layoutStorageMode = IS_LOCAL_DEV_HOST ? 'unknown' : 'local'; // 'server' | 'local'

function saveLocalState() {
  try {
    localStorage.setItem(LOCAL_KEY, JSON.stringify(serializeFullHomeState()));
  } catch {}
}

function readLocalSavedLayouts() {
  try {
    const raw = localStorage.getItem(SAVED_LAYOUTS_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeLocalSavedLayouts(layouts) {
  try {
    localStorage.setItem(SAVED_LAYOUTS_KEY, JSON.stringify(layouts.slice(0, 30)));
  } catch {}
}

function upsertLocalSavedLayout(name, state) {
  const layouts = readLocalSavedLayouts();
  const cleanName = name.trim().slice(0, 60) || 'Untitled Design';
  const entry = {
    id: `layout-${Date.now().toString(36)}`,
    name: cleanName,
    updatedAt: new Date().toISOString(),
    state,
  };
  const idx = layouts.findIndex((l) => l.name === cleanName);
  if (idx >= 0) {
    entry.id = layouts[idx].id || entry.id;
    layouts[idx] = entry;
  } else {
    layouts.unshift(entry);
  }
  writeLocalSavedLayouts(layouts);
  return entry;
}

function deleteLocalSavedLayout(id) {
  writeLocalSavedLayouts(readLocalSavedLayouts().filter((l) => l.id !== id));
}

function updateSavesSubtitle(mode) {
  const sub = document.getElementById('saves-subtitle');
  if (!sub) return;
  sub.textContent =
    mode === 'server'
      ? 'Save designs to the local server or export JSON to share between devices.'
      : 'Save designs in your browser or export JSON to share between devices.';
}

function setSavedLayoutsMessage(listEl, text, colorVar = '--text-muted') {
  listEl.replaceChildren();
  const msg = document.createElement('small');
  msg.style.color = `var(${colorVar})`;
  msg.textContent = text;
  listEl.appendChild(msg);
}

function renderSavedLayouts(listEl, layouts) {
  if (!layouts || layouts.length === 0) {
    setSavedLayoutsMessage(listEl, 'No saved layouts yet. Save your first idea above!');
    return;
  }

  listEl.replaceChildren();
  for (const entry of layouts) {
    const row = document.createElement('div');
    row.className = 'saved-layout-row';

    const info = document.createElement('div');
    const titleEl = document.createElement('strong');
    titleEl.textContent = entry.name || 'Untitled Design';
    const metaEl = document.createElement('small');
    const dateStr = new Date(entry.updatedAt).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' });
    const count = Array.isArray(entry.state?.items) ? entry.state.items.length : 0;
    metaEl.textContent = `Saved ${dateStr} · ${count} pieces`;
    info.append(titleEl, metaEl);

    const actions = document.createElement('div');
    actions.className = 'smart-tile-actions';

    const loadBtn = document.createElement('button');
    loadBtn.className = 'btn-mini';
    loadBtn.type = 'button';
    loadBtn.textContent = 'Load';
    loadBtn.addEventListener('click', () => {
      restoreFullHomeState(entry.state);
      document.getElementById('modal-saves').classList.add('hidden');
      showToast(`Loaded "${entry.name}"`);
    });

    const delBtn = document.createElement('button');
    delBtn.className = 'btn-mini';
    delBtn.type = 'button';
    delBtn.textContent = '✕';
    delBtn.addEventListener('click', async () => {
      if (layoutStorageMode === 'server') {
        try {
          const res = await fetch(`./api/layouts/${encodeURIComponent(entry.id)}`, { method: 'DELETE' });
          if (!res.ok) throw new Error('Delete failed');
        } catch {
          layoutStorageMode = 'local';
          deleteLocalSavedLayout(entry.id);
        }
      } else {
        deleteLocalSavedLayout(entry.id);
      }
      loadCloudLayoutsList();
    });

    actions.append(loadBtn, delBtn);
    row.append(info, actions);
    listEl.appendChild(row);
  }
}

async function loadCloudLayoutsList() {
  const listEl = document.getElementById('saved-layouts-list');
  setSavedLayoutsMessage(listEl, 'Loading saved layouts...');

  if (layoutStorageMode !== 'local') {
    try {
      const res = await fetch('./api/layouts');
      const contentType = res.headers.get('content-type') || '';
      if (res.ok && contentType.includes('application/json')) {
        const data = await res.json();
        if (data && Array.isArray(data.layouts)) {
          layoutStorageMode = 'server';
          updateSavesSubtitle('server');
          renderSavedLayouts(listEl, data.layouts);
          return;
        }
      }
    } catch {
      // Static hosting without API server: fall back to browser localStorage
    }
  }

  layoutStorageMode = 'local';
  updateSavesSubtitle('local');
  renderSavedLayouts(listEl, readLocalSavedLayouts());
}

document.getElementById('btn-save-cloud').addEventListener('click', async () => {
  const input = document.getElementById('input-layout-name');
  const name = input.value.trim() || `SuSa Design · ${new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`;
  const state = serializeFullHomeState();

  if (layoutStorageMode === 'server') {
    try {
      const res = await fetch('./api/layouts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, state }),
      });
      if (res.ok) {
        input.value = '';
        showToast(`Saved "${name}"`);
        loadCloudLayoutsList();
        return;
      }
    } catch {
      layoutStorageMode = 'local';
    }
  }

  layoutStorageMode = 'local';
  updateSavesSubtitle('local');
  upsertLocalSavedLayout(name, state);
  input.value = '';
  showToast(`Saved "${name}"`);
  loadCloudLayoutsList();
});

document.getElementById('btn-export-json').addEventListener('click', () => {
  const blob = new Blob([JSON.stringify(serializeFullHomeState(), null, 2)], { type: 'application/json' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = 'susa-home-layout.json';
  a.click();
});

document.getElementById('input-import-json').addEventListener('change', async (e) => {
  const file = e.target.files?.[0];
  if (!file) return;
  try {
    const txt = await file.text();
    restoreFullHomeState(JSON.parse(txt));
    document.getElementById('modal-saves').classList.add('hidden');
    showToast('Imported JSON layout');
  } catch {
    showToast('Invalid layout JSON file');
  }
});

// --- 12. Initial Boot ---
try {
  const saved = localStorage.getItem(LOCAL_KEY);
  if (saved) {
    restoreFullHomeState(JSON.parse(saved));
  } else {
    applyStylePreset('japandi', true);
  }
} catch {
  applyStylePreset('japandi', true);
}
syncFamilyUI();
syncSmartControlsUI();
syncWallDockLabel();
if (isMobileScreen()) {
  drawerEl.classList.add('collapsed');
  expandBtn.classList.remove('hidden');
}

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

// --- 13. Main 60fps Animation Loop ---
const clock = new THREE.Clock();

function animate() {
  requestAnimationFrame(animate);
  const dt = Math.min(clock.getDelta(), 0.05);
  const elapsed = clock.elapsedTime;

  // Smooth camera glide transitions
  if (camTween) {
    camTween.elapsed += dt;
    const t = Math.min(1, camTween.elapsed / camTween.duration);
    const ease = 1 - Math.pow(1 - t, 3);
    camera.position.lerpVectors(camTween.startPos, camTween.endPos, ease);
    controls.target.lerpVectors(camTween.startTarget, camTween.endTarget, ease);
    camera.fov = THREE.MathUtils.lerp(camTween.startFov, camTween.endFov, ease);
    camera.updateProjectionMatrix();
    if (t >= 1) camTween = null;
  }

  // First-Person Walk-In locomotion + smooth eye height lerp
  if (currentViewMode === 'walkin') {
    const targetEye = walkState.babyLevel ? 0.78 : 1.68;
    walkState.eyeHeight = THREE.MathUtils.lerp(walkState.eyeHeight, targetEye, dt * 8);

    if (walkState.keys.arrowLeft) {
      walkState.yaw += 1.9 * dt;
      updateWalkCameraOrientation();
    }
    if (walkState.keys.arrowRight) {
      walkState.yaw -= 1.9 * dt;
      updateWalkCameraOrientation();
    }

    const speed = (walkState.babyLevel ? 1.65 : 2.95) * dt;
    const forwardX = -Math.sin(walkState.yaw);
    const forwardZ = -Math.cos(walkState.yaw);
    const rightX = Math.cos(walkState.yaw);
    const rightZ = -Math.sin(walkState.yaw);

    let moveX = 0;
    let moveZ = 0;
    if (walkState.keys.forward) { moveX += forwardX; moveZ += forwardZ; }
    if (walkState.keys.backward) { moveX -= forwardX; moveZ -= forwardZ; }
    if (walkState.keys.right) { moveX += rightX; moveZ += rightZ; }
    if (walkState.keys.left) { moveX -= rightX; moveZ -= rightZ; }

    const mag = Math.hypot(moveX, moveZ);
    if (mag > 0.001) {
      moveX = (moveX / mag) * speed;
      moveZ = (moveZ / mag) * speed;
      // Sliding axis-separated collision so walking along walls feels buttery
      if (canWalkTo(camera.position.x + moveX, camera.position.z)) {
        camera.position.x += moveX;
      }
      if (canWalkTo(camera.position.x, camera.position.z + moveZ)) {
        camera.position.z += moveZ;
      }
      camera.position.y = walkState.eyeHeight + Math.sin(elapsed * 9.5) * 0.012;
    } else {
      camera.position.y = walkState.eyeHeight;
    }
  } else {
    // Universal WASD / Arrows XZ floor pan + Q/E horizontal orbit in Orbit modes
    if (!camTween) {
      const k = walkState.keys;
      const panSpeed = 4.6 * dt;
      const fwd = new THREE.Vector3();
      camera.getWorldDirection(fwd);
      fwd.y = 0;
      if (fwd.lengthSq() > 1e-5) fwd.normalize();
      const right = new THREE.Vector3().crossVectors(fwd, new THREE.Vector3(0, 1, 0)).normalize();

      const panDelta = new THREE.Vector3();
      if (k.forward) panDelta.addScaledVector(fwd, panSpeed);
      if (k.backward) panDelta.addScaledVector(fwd, -panSpeed);
      if (k.right || k.arrowRight) panDelta.addScaledVector(right, panSpeed);
      if (k.left || k.arrowLeft) panDelta.addScaledVector(right, -panSpeed);

      if (panDelta.lengthSq() > 0) {
        const nextTx = Math.max(-1.0, Math.min(14.5, controls.target.x + panDelta.x));
        const nextTz = Math.max(-1.0, Math.min(10.5, controls.target.z + panDelta.z));
        const dx = nextTx - controls.target.x;
        const dz = nextTz - controls.target.z;
        controls.target.x += dx;
        controls.target.z += dz;
        camera.position.x += dx;
        camera.position.z += dz;
      }

      if (k.orbitLeft || k.orbitRight) {
        const rotAngle = ((k.orbitLeft ? 1 : 0) - (k.orbitRight ? 1 : 0)) * 1.45 * dt;
        const offset = camera.position.clone().sub(controls.target);
        offset.applyAxisAngle(new THREE.Vector3(0, 1, 0), rotAngle);
        camera.position.copy(controls.target).add(offset);
      }
    }
    controls.update();
  }

  // Smoothly animate hinged doors
  for (const d of apartment.doorObjects) {
    d.pivot.rotation.y = THREE.MathUtils.lerp(d.pivot.rotation.y, d.targetAngle, dt * 7.5);
  }

  // Auto-hide only camera-facing exterior walls in Smart Auto mode
  apartment.updateSmartWalls(camera, controls.target);

  // Subtle selection ring pulse
  if (selectionRing.visible) {
    selectionRing.material.opacity = 0.65 + Math.sin(elapsed * 4) * 0.22;
  }

  family.update(elapsed);
  effects.update(elapsed, dt);
  updateRoomLabels();
  updatePhotoPins();
  drawMiniMap();

  renderer.render(scene, camera);
}

animate();
