import * as THREE from 'three';
import { getMarbleTexture, getRugTexture, getArtworkTexture } from './textures.js?v=2.5';

export const SWATCH_PALETTE = [
  { name: 'Cream Bouclé', hex: '#efe9df' },
  { name: 'Oatmeal Linen', hex: '#d8cfc2' },
  { name: 'Cognac Leather', hex: '#9b5a38' },
  { name: 'Sage Velvet', hex: '#7f9384' },
  { name: 'Terracotta Clay', hex: '#b96d57' },
  { name: 'Nordic Slate', hex: '#48525c' },
  { name: 'Natural Oak', hex: '#c49a6c' },
  { name: 'Smoked Walnut', hex: '#5d4230' },
  { name: 'Blush Cashmere', hex: '#dfc3bc' },
  { name: 'Midnight Charcoal', hex: '#292b2f' },
];

export const CATALOG_CATEGORIES = [
  { id: 'all', label: 'All Pieces' },
  { id: 'living', label: 'Living' },
  { id: 'kitchen', label: 'Kitchen & Dining' },
  { id: 'bedroom', label: 'Master Suite' },
  { id: 'nursery', label: 'Baby & Nursery' },
  { id: 'decor', label: 'Rugs, Art & Plants' },
  { id: 'lighting', label: 'Lighting & Utility' },
  { id: 'outdoor', label: 'Loggia Terrace' },
];

export const CATALOG_ITEMS = [
  {
    type: 'l-sofa',
    name: 'Cloud L-Sectional Sofa',
    category: 'living',
    dims: '2.85 × 1.75 m',
    defaultColor: '#efe9df',
    defaultRoom: 'raum1',
  },
  {
    type: 'sofa-3',
    name: 'Tailored 3-Seater Sofa',
    category: 'living',
    dims: '2.30 × 0.95 m',
    defaultColor: '#d8cfc2',
    defaultRoom: 'raum1',
  },
  {
    type: 'armchair',
    name: 'Sculptural Accent Chair',
    category: 'living',
    dims: '0.86 × 0.84 m',
    defaultColor: '#b96d57',
    defaultRoom: 'raum1',
  },
  {
    type: 'coffee-table',
    name: 'Travertine Oval Table',
    category: 'living',
    dims: '1.30 × 0.72 m',
    defaultColor: '#e8e0d2',
    defaultRoom: 'raum1',
  },
  {
    type: 'tv-console',
    name: 'Walnut Console + 65" OLED TV',
    category: 'living',
    dims: '2.10 × 0.46 m',
    defaultColor: '#6d4e38',
    defaultRoom: 'raum1',
  },
  {
    type: 'bookshelf',
    name: 'Oak & Brass Open Vitrine',
    category: 'living',
    dims: '1.25 × 0.38 m',
    defaultColor: '#b88e60',
    defaultRoom: 'raum1',
  },
  {
    type: 'kitchen-run',
    name: 'Fitted Designer Kitchen Line',
    category: 'kitchen',
    dims: '3.60 × 0.65 m',
    defaultColor: '#e6e0d5',
    defaultRoom: 'kueche',
  },
  {
    type: 'kitchen-island',
    name: 'Waterfall Marble Island + Stools',
    category: 'kitchen',
    dims: '2.15 × 0.96 m',
    defaultColor: '#c49a6c',
    defaultRoom: 'kueche',
  },
  {
    type: 'dining-set',
    name: '6-Seater Dining Table & Chairs',
    category: 'kitchen',
    dims: '2.05 × 1.00 m',
    defaultColor: '#c49a6c',
    defaultRoom: 'kueche',
  },
  {
    type: 'sideboard',
    name: 'Fluted Credenza & Espresso Bar',
    category: 'kitchen',
    dims: '1.55 × 0.45 m',
    defaultColor: '#7a583f',
    defaultRoom: 'kueche',
  },
  {
    type: 'king-bed',
    name: 'Upholstered King Platform Bed',
    category: 'bedroom',
    dims: '2.05 × 2.18 m',
    defaultColor: '#dfd7ca',
    defaultRoom: 'raum3',
  },
  {
    type: 'wardrobe',
    name: 'Floor-to-Ceiling Fluted Wardrobe',
    category: 'bedroom',
    dims: '2.35 × 0.62 m',
    defaultColor: '#ece6dc',
    defaultRoom: 'raum3',
  },
  {
    type: 'nightstand',
    name: 'Oak Nightstand & Linen Lamp',
    category: 'bedroom',
    dims: '0.52 × 0.44 m',
    defaultColor: '#c49a6c',
    defaultRoom: 'raum3',
  },
  {
    type: 'vanity-desk',
    name: 'Atelier Study Desk & Chair',
    category: 'bedroom',
    dims: '1.30 × 0.62 m',
    defaultColor: '#c49a6c',
    defaultRoom: 'raum2',
  },
  {
    type: 'baby-crib',
    name: 'Nordic Oak Baby Crib + Mobile',
    category: 'nursery',
    dims: '1.36 × 0.76 m',
    defaultColor: '#d9b991',
    defaultRoom: 'raum2',
  },
  {
    type: 'changing-station',
    name: 'Nursery Changing Dresser',
    category: 'nursery',
    dims: '1.05 × 0.56 m',
    defaultColor: '#efeae0',
    defaultRoom: 'raum2',
  },
  {
    type: 'rocking-chair',
    name: 'Bouclé Nursing Glider & Pouf',
    category: 'nursery',
    dims: '0.82 × 0.92 m',
    defaultColor: '#efe9df',
    defaultRoom: 'raum2',
  },
  {
    type: 'play-gym',
    name: 'Quilted Baby Play Mat & Gym',
    category: 'nursery',
    dims: '1.25 × 1.25 m',
    defaultColor: '#dfc3bc',
    defaultRoom: 'raum2',
  },
  {
    type: 'stroller',
    name: 'Designer Baby Pram / Stroller',
    category: 'nursery',
    dims: '0.92 × 0.58 m',
    defaultColor: '#48525c',
    defaultRoom: 'flur',
  },
  {
    type: 'rug-berber',
    name: 'Moroccan Berber Wool Rug',
    category: 'decor',
    dims: '3.00 × 2.10 m',
    defaultColor: '#ede6da',
    defaultRoom: 'raum1',
  },
  {
    type: 'rug-nordic',
    name: 'Nordic Arch Woven Rug',
    category: 'decor',
    dims: '2.50 × 1.80 m',
    defaultColor: '#e8e1d5',
    defaultRoom: 'raum3',
  },
  {
    type: 'rug-nursery',
    name: 'Starlight Soft Nursery Rug',
    category: 'decor',
    dims: '2.00 × 2.00 m',
    defaultColor: '#eef1ec',
    defaultRoom: 'raum2',
  },
  {
    type: 'plant-olive',
    name: 'Potted Mediterranean Olive Tree',
    category: 'decor',
    dims: 'Ø 0.65 × 1.75 m',
    defaultColor: '#e6dfd3',
    defaultRoom: 'raum1',
  },
  {
    type: 'plant-monstera',
    name: 'Monstera Deliciosa Planter',
    category: 'decor',
    dims: 'Ø 0.55 × 1.15 m',
    defaultColor: '#d9cbb8',
    defaultRoom: 'kueche',
  },
  {
    type: 'wall-art-warm',
    name: 'Framed Gallery Canvas (Warm)',
    category: 'decor',
    dims: '1.15 × 1.40 m',
    defaultColor: '#2b2623',
    defaultRoom: 'raum1',
  },
  {
    type: 'wall-art-moon',
    name: 'Nursery Crescent Moon Art',
    category: 'decor',
    dims: '0.85 × 1.05 m',
    defaultColor: '#c49a6c',
    defaultRoom: 'raum2',
  },
  {
    type: 'coat-bench',
    name: 'Entryway Oak Bench & Coat Rack',
    category: 'decor',
    dims: '1.25 × 0.42 m',
    defaultColor: '#c49a6c',
    defaultRoom: 'flur',
  },
  {
    type: 'arc-lamp',
    name: 'Brass & Marble Arc Floor Lamp',
    category: 'lighting',
    dims: '0.95 × 2.05 m',
    defaultColor: '#cba36b',
    defaultRoom: 'raum1',
  },
  {
    type: 'washer-tower',
    name: 'Washer & Dryer Utility Tower',
    category: 'lighting',
    dims: '0.64 × 0.64 m',
    defaultColor: '#f3f2ef',
    defaultRoom: 'abst',
  },
  {
    type: 'outdoor-lounge',
    name: 'Teak Terrace Lounge Pair & Table',
    category: 'outdoor',
    dims: '1.85 × 0.80 m',
    defaultColor: '#efe9df',
    defaultRoom: 'loggia',
  },
  {
    type: 'balcony-planter',
    name: 'Botanical Loggia Trough Planter',
    category: 'outdoor',
    dims: '1.20 × 0.36 m',
    defaultColor: '#3a3d40',
    defaultRoom: 'loggia',
  },
];

function addContactShadow(group, w, d) {
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 128;
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(64, 64, 10, 64, 64, 62);
  g.addColorStop(0, 'rgba(20,16,12,0.34)');
  g.addColorStop(0.7, 'rgba(20,16,12,0.12)');
  g.addColorStop(1, 'rgba(20,16,12,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 128);
  const tex = new THREE.CanvasTexture(c);
  const plane = new THREE.Mesh(
    new THREE.PlaneGeometry(w * 1.14, d * 1.14),
    new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false })
  );
  plane.rotation.x = -Math.PI / 2;
  plane.position.y = 0.008;
  group.add(plane);
}

function roundedBox(w, h, d, mat, x = 0, y = 0, z = 0) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
  m.position.set(x, y, z);
  m.castShadow = true;
  m.receiveShadow = true;
  return m;
}

export function createFurnitureMesh(itemData, sharedTvTexture) {
  const meta = CATALOG_ITEMS.find((c) => c.type === itemData.type) || CATALOG_ITEMS[0];
  const colorHex = itemData.color || meta.defaultColor;

  const group = new THREE.Group();
  group.userData = {
    isFurniture: true,
    id: itemData.id || `item-${Math.random().toString(36).slice(2, 8)}`,
    type: itemData.type,
    name: meta.name,
    color: colorHex,
  };

  const primaryMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color(colorHex),
    roughness: 0.72,
    metalness: 0.04,
  });
  group.userData.primaryMat = primaryMat;

  const oakMat = new THREE.MeshStandardMaterial({ color: 0xc2986b, roughness: 0.48 });
  const walnutMat = new THREE.MeshStandardMaterial({ color: 0x624430, roughness: 0.45 });
  const brassMat = new THREE.MeshStandardMaterial({ color: 0xcba36b, roughness: 0.25, metalness: 0.85 });
  const darkMetalMat = new THREE.MeshStandardMaterial({ color: 0x25272b, roughness: 0.35, metalness: 0.7 });
  const linenWhite = new THREE.MeshStandardMaterial({ color: 0xf7f3eb, roughness: 0.82 });
  const sageAccent = new THREE.MeshStandardMaterial({ color: 0x839686, roughness: 0.78 });
  const terraAccent = new THREE.MeshStandardMaterial({ color: 0xc2775e, roughness: 0.78 });
  const marbleLight = new THREE.MeshStandardMaterial({ map: getMarbleTexture(false), roughness: 0.22 });
  const marbleDark = new THREE.MeshStandardMaterial({ map: getMarbleTexture(true), roughness: 0.2 });

  switch (itemData.type) {
    case 'l-sofa': {
      addContactShadow(group, 2.85, 1.75);
      // Base frame
      group.add(roundedBox(2.8, 0.22, 0.96, primaryMat, 0, 0.16, -0.36));
      group.add(roundedBox(1.02, 0.22, 0.82, primaryMat, 0.89, 0.16, 0.52));
      // Plush seat cushions
      group.add(roundedBox(0.88, 0.16, 0.84, primaryMat, -0.9, 0.34, -0.34));
      group.add(roundedBox(0.88, 0.16, 0.84, primaryMat, 0.0, 0.34, -0.34));
      group.add(roundedBox(0.98, 0.16, 1.66, primaryMat, 0.89, 0.34, 0.07));
      // Backrest & armrests
      group.add(roundedBox(2.8, 0.48, 0.2, primaryMat, 0, 0.56, -0.75));
      group.add(roundedBox(0.18, 0.42, 0.96, primaryMat, -1.34, 0.45, -0.36));
      group.add(roundedBox(0.18, 0.42, 1.4, primaryMat, 1.34, 0.45, -0.14));
      // Designer throw pillows
      const p1 = roundedBox(0.38, 0.36, 0.14, terraAccent, -1.02, 0.56, -0.56);
      p1.rotation.z = 0.15;
      group.add(p1);
      const p2 = roundedBox(0.38, 0.36, 0.14, sageAccent, 0.95, 0.56, -0.56);
      p2.rotation.z = -0.12;
      group.add(p2);
      break;
    }

    case 'sofa-3': {
      addContactShadow(group, 2.3, 0.95);
      group.add(roundedBox(2.26, 0.22, 0.92, primaryMat, 0, 0.17, 0));
      group.add(roundedBox(0.68, 0.16, 0.78, primaryMat, -0.7, 0.35, 0.04));
      group.add(roundedBox(0.68, 0.16, 0.78, primaryMat, 0, 0.35, 0.04));
      group.add(roundedBox(0.68, 0.16, 0.78, primaryMat, 0.7, 0.35, 0.04));
      group.add(roundedBox(2.26, 0.46, 0.18, primaryMat, 0, 0.56, -0.38));
      group.add(roundedBox(0.16, 0.4, 0.92, primaryMat, -1.06, 0.44, 0));
      group.add(roundedBox(0.16, 0.4, 0.92, primaryMat, 1.06, 0.44, 0));
      group.add(roundedBox(0.34, 0.32, 0.12, sageAccent, -0.82, 0.55, -0.2));
      group.add(roundedBox(0.34, 0.32, 0.12, terraAccent, 0.82, 0.55, -0.2));
      break;
    }

    case 'armchair': {
      addContactShadow(group, 0.88, 0.86);
      primaryMat.roughness = 0.68;
      group.add(roundedBox(0.78, 0.24, 0.76, primaryMat, 0, 0.24, 0));
      group.add(roundedBox(0.76, 0.46, 0.18, primaryMat, 0, 0.55, -0.3));
      group.add(roundedBox(0.14, 0.34, 0.74, primaryMat, -0.36, 0.44, 0));
      group.add(roundedBox(0.14, 0.34, 0.74, primaryMat, 0.36, 0.44, 0));
      for (const [lx, lz] of [[-0.3, -0.28], [0.3, -0.28], [-0.3, 0.28], [0.3, 0.28]]) {
        group.add(roundedBox(0.04, 0.14, 0.04, walnutMat, lx, 0.07, lz));
      }
      break;
    }

    case 'coffee-table': {
      addContactShadow(group, 1.32, 0.74);
      const top = new THREE.Mesh(new THREE.CylinderGeometry(0.64, 0.64, 0.045, 36), marbleLight);
      top.scale.set(1.02, 1, 0.58);
      top.position.y = 0.39;
      top.castShadow = true;
      top.receiveShadow = true;
      group.add(top);

      const leg1 = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.17, 0.37, 24), primaryMat);
      leg1.position.set(-0.32, 0.185, 0);
      leg1.castShadow = true;
      group.add(leg1);
      const leg2 = leg1.clone();
      leg2.position.x = 0.32;
      group.add(leg2);

      // Coffee table books + sculptural ceramic vase
      group.add(roundedBox(0.28, 0.035, 0.21, darkMetalMat, -0.2, 0.43, 0.02));
      group.add(roundedBox(0.24, 0.028, 0.18, terraAccent, -0.2, 0.46, 0.02));
      const vase = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.08, 0.19, 18), linenWhite);
      vase.position.set(0.24, 0.5, -0.03);
      group.add(vase);
      break;
    }

    case 'tv-console': {
      addContactShadow(group, 2.15, 0.48);
      primaryMat.roughness = 0.46;
      // Low credenza cabinet
      group.add(roundedBox(2.1, 0.38, 0.44, primaryMat, 0, 0.27, 0));
      group.add(roundedBox(2.12, 0.025, 0.46, marbleLight, 0, 0.47, 0));
      for (const lx of [-0.92, -0.3, 0.3, 0.92]) {
        group.add(roundedBox(0.03, 0.08, 0.38, brassMat, lx, 0.04, 0));
      }
      // 65" Ultra-slim OLED Smart TV
      const bezel = roundedBox(1.46, 0.84, 0.026, darkMetalMat, 0, 1.02, -0.06);
      group.add(bezel);
      const stand = roundedBox(0.32, 0.12, 0.18, darkMetalMat, 0, 0.54, -0.06);
      group.add(stand);

      const screenMat = new THREE.MeshStandardMaterial({
        color: 0x0d0f12,
        roughness: 0.14,
        metalness: 0.2,
        map: sharedTvTexture || null,
        emissive: new THREE.Color(0xffffff),
        emissiveMap: sharedTvTexture || null,
        emissiveIntensity: 0.0,
      });
      const screen = new THREE.Mesh(new THREE.PlaneGeometry(1.41, 0.79), screenMat);
      screen.position.set(0, 1.02, -0.044);
      screen.userData.isTvScreen = true;
      group.add(screen);

      // Soundbar on console
      group.add(roundedBox(0.88, 0.055, 0.09, darkMetalMat, 0, 0.51, 0.09));
      break;
    }

    case 'bookshelf': {
      addContactShadow(group, 1.25, 0.4);
      primaryMat.roughness = 0.48;
      for (const sx of [-0.58, 0.58]) {
        group.add(roundedBox(0.03, 1.92, 0.36, darkMetalMat, sx, 0.96, 0));
      }
      for (let i = 0; i < 5; i++) {
        const sy = 0.18 + i * 0.42;
        group.add(roundedBox(1.22, 0.03, 0.36, primaryMat, 0, sy, 0));
        if (i < 4) {
          // Curated books & ceramic objects
          group.add(roundedBox(0.22, 0.24, 0.2, i % 2 === 0 ? terraAccent : sageAccent, -0.32 + (i % 2) * 0.5, sy + 0.135, 0));
          const orb = new THREE.Mesh(new THREE.SphereGeometry(0.075, 16, 16), brassMat);
          orb.position.set(0.28 - (i % 2) * 0.45, sy + 0.09, 0);
          group.add(orb);
        }
      }
      break;
    }

    case 'kitchen-run': {
      addContactShadow(group, 3.6, 0.68);
      primaryMat.roughness = 0.38;
      // Base cabinets (2.9m) + Tall fridge/oven column (0.7m)
      group.add(roundedBox(2.85, 0.88, 0.62, primaryMat, -0.36, 0.44, 0));
      group.add(roundedBox(2.87, 0.04, 0.65, marbleLight, -0.36, 0.9, 0.01));
      // Tall integrated fridge + oven tower on right
      group.add(roundedBox(0.72, 2.22, 0.64, primaryMat, 1.44, 1.11, 0));
      group.add(roundedBox(0.58, 0.48, 0.02, darkMetalMat, 1.44, 1.18, 0.33)); // Built-in oven glass
      // Induction cooktop
      group.add(roundedBox(0.76, 0.012, 0.48, darkMetalMat, -0.95, 0.925, 0.02));
      // Undermount sink + brass gooseneck tap
      group.add(roundedBox(0.56, 0.014, 0.42, darkMetalMat, 0.28, 0.923, 0.02));
      const tap = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.016, 0.3, 12), brassMat);
      tap.position.set(0.28, 1.06, -0.18);
      group.add(tap);
      // Upper wall cabinets + warm LED under-cabinet strip
      group.add(roundedBox(2.85, 0.68, 0.36, oakMat, -0.36, 1.88, -0.13));
      const ledStrip = new THREE.Mesh(
        new THREE.BoxGeometry(2.75, 0.015, 0.04),
        new THREE.MeshStandardMaterial({ color: 0xffe8c2, emissive: 0xffd699, emissiveIntensity: 1.5 })
      );
      ledStrip.position.set(-0.36, 1.53, -0.05);
      ledStrip.userData.isLampGlow = true;
      group.add(ledStrip);
      break;
    }

    case 'kitchen-island': {
      addContactShadow(group, 2.18, 1.05);
      primaryMat.roughness = 0.46;
      // Fluted wood island base + marble waterfall top & sides
      group.add(roundedBox(2.04, 0.88, 0.82, primaryMat, 0, 0.44, -0.05));
      group.add(roundedBox(2.14, 0.05, 0.96, marbleLight, 0, 0.905, 0));
      group.add(roundedBox(0.05, 0.92, 0.96, marbleLight, -1.045, 0.46, 0));
      group.add(roundedBox(0.05, 0.92, 0.96, marbleLight, 1.045, 0.46, 0));
      // Fruit bowl centerpiece
      const bowl = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.1, 0.08, 24), darkMetalMat);
      bowl.position.set(-0.25, 0.97, -0.04);
      group.add(bowl);
      // 3 Designer Counter Barstools tucked along front overhang
      for (const sx of [-0.66, 0, 0.66]) {
        const seat = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.18, 0.06, 22), linenWhite);
        seat.position.set(sx, 0.65, 0.46);
        seat.castShadow = true;
        group.add(seat);
        for (const [lx, lz] of [[-0.12, -0.12], [0.12, -0.12], [-0.12, 0.12], [0.12, 0.12]]) {
          group.add(roundedBox(0.025, 0.63, 0.025, darkMetalMat, sx + lx, 0.315, 0.46 + lz));
        }
      }
      break;
    }

    case 'dining-set': {
      addContactShadow(group, 2.15, 1.55);
      primaryMat.roughness = 0.44;
      group.add(roundedBox(2.04, 0.045, 0.98, primaryMat, 0, 0.75, 0));
      for (const [lx, lz] of [[-0.86, -0.38], [0.86, -0.38], [-0.86, 0.38], [0.86, 0.38]]) {
        group.add(roundedBox(0.06, 0.74, 0.06, primaryMat, lx, 0.37, lz));
      }
      // 6 Wishbone-inspired dining chairs (3 per side)
      for (const side of [-1, 1]) {
        for (const cx of [-0.64, 0, 0.64]) {
          const ch = new THREE.Group();
          ch.position.set(cx, 0, side * 0.64);
          if (side === -1) ch.rotation.y = Math.PI;
          ch.add(roundedBox(0.44, 0.04, 0.42, linenWhite, 0, 0.45, 0));
          ch.add(roundedBox(0.44, 0.34, 0.035, primaryMat, 0, 0.64, 0.19));
          for (const [qx, qz] of [[-0.18, -0.17], [0.18, -0.17], [-0.18, 0.17], [0.18, 0.17]]) {
            ch.add(roundedBox(0.03, 0.44, 0.03, primaryMat, qx, 0.22, qz));
          }
          group.add(ch);
        }
      }
      // Centerpiece ceramic pitcher
      const vase = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.09, 0.22, 18), brassMat);
      vase.position.set(0, 0.88, 0);
      group.add(vase);
      break;
    }

    case 'sideboard': {
      addContactShadow(group, 1.55, 0.46);
      primaryMat.roughness = 0.45;
      group.add(roundedBox(1.52, 0.66, 0.44, primaryMat, 0, 0.45, 0));
      group.add(roundedBox(1.54, 0.03, 0.46, marbleDark, 0, 0.795, 0));
      for (const lx of [-0.65, 0.65]) {
        group.add(roundedBox(0.035, 0.12, 0.36, brassMat, lx, 0.06, 0));
      }
      // Espresso machine + cups
      group.add(roundedBox(0.28, 0.3, 0.26, darkMetalMat, -0.42, 0.96, 0));
      group.add(roundedBox(0.14, 0.08, 0.08, brassMat, -0.42, 0.98, 0.14));
      break;
    }

    case 'king-bed': {
      addContactShadow(group, 2.08, 2.2);
      // Upholstered frame + tall channel-tufted headboard
      group.add(roundedBox(1.98, 0.26, 2.12, primaryMat, 0, 0.17, 0.04));
      group.add(roundedBox(2.06, 1.16, 0.16, primaryMat, 0, 0.58, -1.02));
      // Plush mattress & layered linen duvet + throw blanket
      group.add(roundedBox(1.82, 0.24, 1.98, linenWhite, 0, 0.4, 0.06));
      group.add(roundedBox(1.86, 0.12, 1.38, linenWhite, 0, 0.54, 0.34));
      group.add(roundedBox(1.88, 0.08, 0.58, sageAccent, 0, 0.57, 0.76));
      // 4 Hotel pillows
      for (const px of [-0.46, 0.46]) {
        group.add(roundedBox(0.74, 0.18, 0.42, linenWhite, px, 0.58, -0.68));
        group.add(roundedBox(0.62, 0.16, 0.32, terraAccent, px, 0.58, -0.46));
      }
      break;
    }

    case 'wardrobe': {
      addContactShadow(group, 2.36, 0.64);
      primaryMat.roughness = 0.5;
      group.add(roundedBox(2.34, 2.36, 0.6, primaryMat, 0, 1.18, 0));
      // Vertical brass pulls & door seams
      for (const dx of [-0.58, 0, 0.58]) {
        group.add(roundedBox(0.008, 2.32, 0.015, darkMetalMat, dx, 1.18, 0.305));
      }
      for (const hx of [-0.63, -0.53, 0.53, 0.63]) {
        group.add(roundedBox(0.018, 0.62, 0.025, brassMat, hx, 1.15, 0.315));
      }
      break;
    }

    case 'nightstand': {
      addContactShadow(group, 0.54, 0.46);
      primaryMat.roughness = 0.46;
      group.add(roundedBox(0.5, 0.46, 0.42, primaryMat, 0, 0.28, 0));
      group.add(roundedBox(0.14, 0.018, 0.025, brassMat, 0, 0.36, 0.22));
      // Warm bedside table lamp
      const base = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 0.18, 18), brassMat);
      base.position.set(0, 0.6, 0);
      group.add(base);
      const shadeMat = new THREE.MeshStandardMaterial({
        color: 0xfff3de,
        emissive: 0xffd79e,
        emissiveIntensity: 1.1,
        roughness: 0.7,
      });
      const shade = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.16, 0.2, 22), shadeMat);
      shade.position.set(0, 0.78, 0);
      shade.userData.isLampGlow = true;
      group.add(shade);
      break;
    }

    case 'vanity-desk': {
      addContactShadow(group, 1.32, 0.75);
      primaryMat.roughness = 0.45;
      group.add(roundedBox(1.28, 0.05, 0.6, primaryMat, 0, 0.74, -0.05));
      for (const [lx, lz] of [[-0.58, -0.3], [0.58, -0.3], [-0.58, 0.2], [0.58, 0.2]]) {
        group.add(roundedBox(0.04, 0.73, 0.04, darkMetalMat, lx, 0.365, lz));
      }
      // Laptop on desk
      group.add(roundedBox(0.34, 0.012, 0.24, darkMetalMat, 0, 0.772, -0.02));
      const lScreen = roundedBox(0.34, 0.22, 0.01, darkMetalMat, 0, 0.88, -0.14);
      lScreen.rotation.x = -0.2;
      group.add(lScreen);
      // Bouclé task chair
      group.add(roundedBox(0.48, 0.06, 0.46, linenWhite, 0, 0.46, 0.34));
      group.add(roundedBox(0.48, 0.34, 0.06, linenWhite, 0, 0.64, 0.55));
      group.add(roundedBox(0.04, 0.44, 0.04, brassMat, 0, 0.22, 0.34));
      break;
    }

    case 'baby-crib': {
      addContactShadow(group, 1.38, 0.78);
      primaryMat.roughness = 0.45;
      // Crib ends & mattress
      group.add(roundedBox(0.05, 0.92, 0.74, primaryMat, -0.66, 0.48, 0));
      group.add(roundedBox(0.05, 0.92, 0.74, primaryMat, 0.66, 0.48, 0));
      group.add(roundedBox(1.3, 0.12, 0.7, linenWhite, 0, 0.34, 0));
      group.add(roundedBox(0.42, 0.06, 0.64, sageAccent, 0.36, 0.42, 0)); // Baby blanket
      // Side rails & wooden spindles
      for (const rz of [-0.35, 0.35]) {
        group.add(roundedBox(1.34, 0.04, 0.04, primaryMat, 0, 0.92, rz));
        group.add(roundedBox(1.34, 0.04, 0.04, primaryMat, 0, 0.24, rz));
        for (let i = -5; i <= 5; i++) {
          const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, 0.66, 8), primaryMat);
          bar.position.set(i * 0.11, 0.58, rz);
          group.add(bar);
        }
      }
      // Hanging wooden mobile with golden stars above crib
      group.add(roundedBox(0.025, 0.52, 0.025, oakMat, -0.25, 1.18, -0.35));
      group.add(roundedBox(0.025, 0.025, 0.38, oakMat, -0.25, 1.43, -0.17));
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.008, 8, 24), brassMat);
      ring.rotation.x = Math.PI / 2;
      ring.position.set(-0.25, 1.32, 0);
      group.add(ring);
      for (let k = 0; k < 3; k++) {
        const a = (k * Math.PI * 2) / 3;
        const star = new THREE.Mesh(new THREE.OctahedronGeometry(0.035, 0), brassMat);
        star.position.set(-0.25 + Math.cos(a) * 0.12, 1.21, Math.sin(a) * 0.12);
        group.add(star);
      }
      break;
    }

    case 'changing-station': {
      addContactShadow(group, 1.06, 0.58);
      group.add(roundedBox(1.04, 0.88, 0.54, primaryMat, 0, 0.46, 0));
      // Oak changing tray + cushioned pad on top
      group.add(roundedBox(0.76, 0.08, 0.52, oakMat, -0.08, 0.94, 0));
      group.add(roundedBox(0.7, 0.05, 0.46, linenWhite, -0.08, 0.96, 0));
      for (const dy of [0.24, 0.52, 0.78]) {
        group.add(roundedBox(0.16, 0.02, 0.025, brassMat, -0.24, dy, 0.28));
        group.add(roundedBox(0.16, 0.02, 0.025, brassMat, 0.24, dy, 0.28));
      }
      break;
    }

    case 'rocking-chair': {
      addContactShadow(group, 0.84, 0.94);
      group.add(roundedBox(0.74, 0.2, 0.72, primaryMat, 0, 0.34, 0));
      group.add(roundedBox(0.74, 0.56, 0.16, primaryMat, 0, 0.68, -0.28));
      group.add(roundedBox(0.12, 0.36, 0.68, primaryMat, -0.34, 0.52, 0));
      group.add(roundedBox(0.12, 0.36, 0.68, primaryMat, 0.34, 0.52, 0));
      // Curved oak rocker runners
      for (const rx of [-0.3, 0.3]) {
        group.add(roundedBox(0.04, 0.035, 0.88, oakMat, rx, 0.04, 0.02));
        group.add(roundedBox(0.04, 0.22, 0.04, oakMat, rx, 0.15, -0.22));
        group.add(roundedBox(0.04, 0.22, 0.04, oakMat, rx, 0.15, 0.22));
      }
      // Matching round pouf ottoman
      const pouf = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.25, 0.32, 24), primaryMat);
      pouf.position.set(0, 0.16, 0.66);
      pouf.castShadow = true;
      group.add(pouf);
      break;
    }

    case 'play-gym': {
      const mat = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.62, 0.03, 32), primaryMat);
      mat.position.y = 0.018;
      mat.receiveShadow = true;
      group.add(mat);
      // Wooden A-frame baby activity arch
      const legA = roundedBox(0.03, 0.62, 0.03, oakMat, -0.38, 0.29, 0);
      legA.rotation.x = 0.22;
      group.add(legA);
      const legB = roundedBox(0.03, 0.62, 0.03, oakMat, 0.38, 0.29, 0);
      legB.rotation.x = -0.22;
      group.add(legB);
      group.add(roundedBox(0.84, 0.03, 0.03, oakMat, 0, 0.56, 0));
      // Toy blocks & plush rings
      group.add(roundedBox(0.08, 0.08, 0.08, sageAccent, 0.22, 0.07, 0.25));
      group.add(roundedBox(0.07, 0.07, 0.07, terraAccent, 0.31, 0.065, 0.18));
      break;
    }

    case 'stroller': {
      addContactShadow(group, 0.88, 0.58);
      // Sleek European baby pram / bassinet + leatherette handlebar
      group.add(roundedBox(0.72, 0.26, 0.42, primaryMat, 0.04, 0.64, 0));
      const hood = new THREE.Mesh(new THREE.SphereGeometry(0.22, 18, 14, 0, Math.PI), primaryMat);
      hood.rotation.x = -Math.PI / 2;
      hood.position.set(0.22, 0.77, 0);
      group.add(hood);
      // Handlebar & chassis
      group.add(roundedBox(0.03, 0.68, 0.03, darkMetalMat, -0.32, 0.62, -0.22));
      group.add(roundedBox(0.03, 0.68, 0.03, darkMetalMat, -0.32, 0.62, 0.22));
      group.add(roundedBox(0.04, 0.04, 0.46, walnutMat, -0.44, 0.96, 0));
      // 4 Wheels
      for (const [wx, wz, r] of [[-0.28, -0.24, 0.13], [-0.28, 0.24, 0.13], [0.28, -0.2, 0.09], [0.28, 0.2, 0.09]]) {
        const wheel = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 0.035, 20), darkMetalMat);
        wheel.rotation.x = Math.PI / 2;
        wheel.position.set(wx, r, wz);
        group.add(wheel);
      }
      break;
    }

    case 'rug-berber':
    case 'rug-nordic':
    case 'rug-nursery': {
      const dims =
        itemData.type === 'rug-berber'
          ? [3.0, 2.1, 'berber']
          : itemData.type === 'rug-nordic'
          ? [2.5, 1.8, 'nordic']
          : [2.0, 2.0, 'nursery'];
      const rugMat = new THREE.MeshStandardMaterial({
        map: getRugTexture(dims[2], colorHex),
        roughness: 0.92,
      });
      const rug = new THREE.Mesh(new THREE.BoxGeometry(dims[0], 0.014, dims[1]), rugMat);
      rug.position.y = 0.008;
      rug.receiveShadow = true;
      group.add(rug);
      group.userData.isRug = true;
      break;
    }

    case 'plant-olive':
    case 'plant-monstera': {
      const isOlive = itemData.type === 'plant-olive';
      addContactShadow(group, 0.52, 0.52);
      const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.17, 0.4, 24), primaryMat);
      pot.position.y = 0.2;
      pot.castShadow = true;
      group.add(pot);

      const soil = new THREE.Mesh(
        new THREE.CylinderGeometry(0.2, 0.2, 0.03, 20),
        new THREE.MeshStandardMaterial({ color: 0x3b2d22, roughness: 0.95 })
      );
      soil.position.y = 0.39;
      group.add(soil);

      const leafMat = new THREE.MeshStandardMaterial({
        color: isOlive ? 0x6c8266 : 0x3e6b43,
        roughness: 0.68,
      });

      if (isOlive) {
        const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.04, 1.05, 10), walnutMat);
        trunk.position.y = 0.9;
        group.add(trunk);
        for (const [fx, fy, fz, r] of [[0, 1.48, 0, 0.32], [-0.18, 1.32, 0.12, 0.22], [0.18, 1.36, -0.1, 0.24]]) {
          const crown = new THREE.Mesh(new THREE.IcosahedronGeometry(r, 1), leafMat);
          crown.position.set(fx, fy, fz);
          crown.castShadow = true;
          group.add(crown);
        }
      } else {
        for (let i = 0; i < 7; i++) {
          const a = (i * Math.PI * 2) / 7;
          const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.014, 0.55, 8), leafMat);
          stem.position.set(Math.cos(a) * 0.1, 0.62, Math.sin(a) * 0.1);
          stem.rotation.z = Math.cos(a) * 0.35;
          stem.rotation.x = Math.sin(a) * 0.35;
          group.add(stem);

          const leaf = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.12, 0.012, 14), leafMat);
          leaf.position.set(Math.cos(a) * 0.24, 0.82 + (i % 3) * 0.08, Math.sin(a) * 0.24);
          leaf.rotation.x = 0.35 * Math.sin(a);
          leaf.rotation.z = -0.35 * Math.cos(a);
          leaf.castShadow = true;
          group.add(leaf);
        }
      }
      break;
    }

    case 'wall-art-warm':
    case 'wall-art-moon': {
      const isWarm = itemData.type === 'wall-art-warm';
      const w = isWarm ? 1.15 : 0.85;
      const h = isWarm ? 1.38 : 1.05;
      const frame = roundedBox(w, h, 0.04, primaryMat, 0, 1.56, 0);
      group.add(frame);
      const artMat = new THREE.MeshStandardMaterial({
        map: getArtworkTexture(isWarm ? 'abstract-warm' : 'nursery-moon'),
        roughness: 0.65,
      });
      const canvas = new THREE.Mesh(new THREE.PlaneGeometry(w - 0.08, h - 0.08), artMat);
      canvas.position.set(0, 1.56, 0.022);
      group.add(canvas);
      break;
    }

    case 'coat-bench': {
      addContactShadow(group, 1.26, 0.44);
      primaryMat.roughness = 0.45;
      group.add(roundedBox(1.24, 0.045, 0.4, primaryMat, 0, 0.44, 0));
      group.add(roundedBox(1.16, 0.06, 0.36, linenWhite, 0, 0.49, 0));
      for (const [lx, lz] of [[-0.56, -0.16], [0.56, -0.16], [-0.56, 0.16], [0.56, 0.16]]) {
        group.add(roundedBox(0.04, 0.43, 0.04, primaryMat, lx, 0.215, lz));
      }
      // Tall brass coat stand beside bench
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.022, 1.72, 14), brassMat);
      pole.position.set(0.52, 0.86, -0.12);
      group.add(pole);
      break;
    }

    case 'arc-lamp': {
      addContactShadow(group, 0.44, 0.44);
      const base = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.19, 0.08, 24), marbleLight);
      base.position.y = 0.04;
      group.add(base);
      const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.016, 1.88, 14), brassMat);
      stem.position.set(0, 0.98, 0);
      group.add(stem);
      const arm = roundedBox(0.62, 0.02, 0.02, brassMat, 0.3, 1.92, 0);
      group.add(arm);
      const domeMat = new THREE.MeshStandardMaterial({
        color: 0xffefd2,
        emissive: 0xffd28e,
        emissiveIntensity: 1.8,
        roughness: 0.3,
      });
      const dome = new THREE.Mesh(new THREE.SphereGeometry(0.17, 22, 16), domeMat);
      dome.position.set(0.58, 1.82, 0);
      dome.userData.isLampGlow = true;
      group.add(dome);
      break;
    }

    case 'washer-tower': {
      addContactShadow(group, 0.66, 0.66);
      // Stacked Miele-style Washer + Dryer utility tower for Abstellraum
      group.add(roundedBox(0.62, 0.86, 0.62, primaryMat, 0, 0.43, 0));
      group.add(roundedBox(0.62, 0.86, 0.62, primaryMat, 0, 1.31, 0));
      for (const py of [0.42, 1.3]) {
        const doorRing = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.025, 12, 28), darkMetalMat);
        doorRing.position.set(0, py, 0.315);
        group.add(doorRing);
      }
      break;
    }

    case 'outdoor-lounge': {
      addContactShadow(group, 1.86, 0.82);
      for (const cx of [-0.58, 0.58]) {
        const ch = new THREE.Group();
        ch.position.x = cx;
        ch.add(roundedBox(0.66, 0.14, 0.68, oakMat, 0, 0.24, 0));
        ch.add(roundedBox(0.62, 0.12, 0.62, primaryMat, 0, 0.35, 0.02));
        ch.add(roundedBox(0.62, 0.38, 0.12, primaryMat, 0, 0.55, -0.25));
        for (const [lx, lz] of [[-0.28, -0.28], [0.28, -0.28], [-0.28, 0.28], [0.28, 0.28]]) {
          ch.add(roundedBox(0.04, 0.24, 0.04, oakMat, lx, 0.12, lz));
        }
        group.add(ch);
      }
      const bistro = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.03, 24), oakMat);
      bistro.position.set(0, 0.42, 0.08);
      group.add(bistro);
      const bLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.08, 0.41, 14), oakMat);
      bLeg.position.set(0, 0.205, 0.08);
      group.add(bLeg);
      break;
    }

    case 'balcony-planter': {
      addContactShadow(group, 1.22, 0.38);
      group.add(roundedBox(1.2, 0.42, 0.34, primaryMat, 0, 0.21, 0));
      const greeneryMat = new THREE.MeshStandardMaterial({ color: 0x5c7c56, roughness: 0.8 });
      const lavenderMat = new THREE.MeshStandardMaterial({ color: 0x8e7ca8, roughness: 0.82 });
      for (let i = -2; i <= 2; i++) {
        const bush = new THREE.Mesh(new THREE.DodecahedronGeometry(0.16, 1), greeneryMat);
        bush.position.set(i * 0.22, 0.48, 0);
        group.add(bush);
        if (i % 2 === 0) {
          const bloom = new THREE.Mesh(new THREE.SphereGeometry(0.08, 10, 10), lavenderMat);
          bloom.position.set(i * 0.22, 0.62, 0.03);
          group.add(bloom);
        }
      }
      break;
    }
  }

  group.position.set(itemData.x ?? 8.5, 0, itemData.z ?? 7.2);
  group.rotation.y = itemData.rot ?? 0;

  return group;
}

// 4 Curated Complete Apartment Style Presets (99.30 m²)
export const STYLE_PRESETS = {
  japandi: {
    name: 'Warm Japandi & Bouclé',
    floorStyle: 'natural-oak',
    wallStyle: 'gallery-alabaster',
    items: [
      // Raum 1 — Living Lounge
      { id: 'f-rug1', type: 'rug-berber', x: 9.25, z: 7.35, rot: 0, color: '#ede6da' },
      { id: 'f-sofa1', type: 'l-sofa', x: 9.25, z: 6.72, rot: 0, color: '#efe9df' },
      { id: 'f-coffee1', type: 'coffee-table', x: 9.0, z: 7.62, rot: 0, color: '#e8e0d2' },
      { id: 'f-tv1', type: 'tv-console', x: 9.25, z: 8.78, rot: Math.PI, color: '#6d4e38' },
      { id: 'f-chair1', type: 'armchair', x: 6.95, z: 7.75, rot: 0.92, color: '#b96d57' },
      { id: 'f-lamp1', type: 'arc-lamp', x: 10.95, z: 6.38, rot: 2.35, color: '#cba36b' },
      { id: 'f-olive1', type: 'plant-olive', x: 6.35, z: 8.62, rot: 0, color: '#e6dfd3' },
      { id: 'f-shelf1', type: 'bookshelf', x: 12.78, z: 8.05, rot: -Math.PI / 2, color: '#b88e60' },
      { id: 'f-art1', type: 'wall-art-warm', x: 11.45, z: 9.02, rot: Math.PI, color: '#2b2623' },

      // Küche & Open Dining (aligned to real plumbing/power wall on Bad West face)
      { id: 'f-krun', type: 'kitchen-run', x: 10.56, z: 3.98, rot: -Math.PI / 2, color: '#e6e0d5' },
      { id: 'f-kisland', type: 'kitchen-island', x: 8.75, z: 3.85, rot: -Math.PI / 2, color: '#c49a6c' },
      { id: 'f-dining', type: 'dining-set', x: 7.55, z: 4.95, rot: Math.PI / 2, color: '#c49a6c' },
      { id: 'f-monstera', type: 'plant-monstera', x: 6.85, z: 2.35, rot: 0, color: '#d9cbb8' },

      // Raum 3 — Master Suite (Sunaina & Sahil)
      { id: 'f-rug3', type: 'rug-nordic', x: 1.55, z: 3.35, rot: Math.PI / 2, color: '#e8e1d5' },
      { id: 'f-bed3', type: 'king-bed', x: 1.15, z: 3.25, rot: Math.PI / 2, color: '#dfd7ca' },
      { id: 'f-ns3a', type: 'nightstand', x: 0.3, z: 1.98, rot: Math.PI / 2, color: '#c49a6c' },
      { id: 'f-ns3b', type: 'nightstand', x: 0.3, z: 4.52, rot: Math.PI / 2, color: '#c49a6c' },
      { id: 'f-ward3', type: 'wardrobe', x: 1.48, z: 0.36, rot: 0, color: '#ece6dc' },

      // Raum 2 — Baby Nursery & Study
      { id: 'f-rug2', type: 'rug-nursery', x: 4.82, z: 3.85, rot: 0, color: '#eef1ec' },
      { id: 'f-crib', type: 'baby-crib', x: 6.02, z: 3.15, rot: -Math.PI / 2, color: '#d9b991' },
      { id: 'f-change', type: 'changing-station', x: 6.12, z: 4.68, rot: -Math.PI / 2, color: '#efeae0' },
      { id: 'f-rocker', type: 'rocking-chair', x: 3.72, z: 4.55, rot: 0.85, color: '#efe9df' },
      { id: 'f-play', type: 'play-gym', x: 4.65, z: 3.85, rot: 0.3, color: '#dfc3bc' },
      { id: 'f-art2', type: 'wall-art-moon', x: 6.38, z: 3.15, rot: -Math.PI / 2, color: '#c49a6c' },

      // Flur & Abstellraum & Loggia
      { id: 'f-bench', type: 'coat-bench', x: 6.25, z: 0.28, rot: 0, color: '#c49a6c' },
      { id: 'f-stroller', type: 'stroller', x: 7.85, z: 0.52, rot: -0.2, color: '#48525c' },
      { id: 'f-washer', type: 'washer-tower', x: 10.78, z: 0.38, rot: 0, color: '#f3f2ef' },
      { id: 'f-out1', type: 'outdoor-lounge', x: 2.25, z: 6.62, rot: 0, color: '#efe9df' },
      { id: 'f-planter1', type: 'balcony-planter', x: 4.65, z: 7.18, rot: 0, color: '#3a3d40' },
    ],
  },

  'berlin-loft': {
    name: 'Modern Berlin Loft',
    floorStyle: 'natural-oak',
    wallStyle: 'warm-greige',
    items: [
      { id: 'f-rug1', type: 'rug-berber', x: 9.25, z: 7.35, rot: 0, color: '#d8cfc2' },
      { id: 'f-sofa1', type: 'l-sofa', x: 9.25, z: 6.72, rot: 0, color: '#9b5a38' },
      { id: 'f-coffee1', type: 'coffee-table', x: 9.0, z: 7.62, rot: 0, color: '#292b2f' },
      { id: 'f-tv1', type: 'tv-console', x: 9.25, z: 8.78, rot: Math.PI, color: '#292b2f' },
      { id: 'f-chair1', type: 'armchair', x: 6.95, z: 7.75, rot: 0.92, color: '#48525c' },
      { id: 'f-lamp1', type: 'arc-lamp', x: 10.95, z: 6.38, rot: 2.35, color: '#cba36b' },
      { id: 'f-olive1', type: 'plant-olive', x: 6.35, z: 8.62, rot: 0, color: '#292b2f' },
      { id: 'f-side1', type: 'sideboard', x: 12.78, z: 7.95, rot: -Math.PI / 2, color: '#5d4230' },
      { id: 'f-krun', type: 'kitchen-run', x: 10.56, z: 3.98, rot: -Math.PI / 2, color: '#292b2f' },
      { id: 'f-kisland', type: 'kitchen-island', x: 8.75, z: 3.85, rot: -Math.PI / 2, color: '#5d4230' },
      { id: 'f-dining', type: 'dining-set', x: 7.55, z: 4.95, rot: Math.PI / 2, color: '#5d4230' },
      { id: 'f-monstera', type: 'plant-monstera', x: 6.85, z: 2.35, rot: 0, color: '#292b2f' },
      { id: 'f-bed3', type: 'king-bed', x: 1.15, z: 3.25, rot: Math.PI / 2, color: '#48525c' },
      { id: 'f-ns3a', type: 'nightstand', x: 0.3, z: 1.98, rot: Math.PI / 2, color: '#5d4230' },
      { id: 'f-ward3', type: 'wardrobe', x: 1.48, z: 0.36, rot: 0, color: '#d8cfc2' },
      { id: 'f-crib', type: 'baby-crib', x: 6.02, z: 3.15, rot: -Math.PI / 2, color: '#c49a6c' },
      { id: 'f-desk2', type: 'vanity-desk', x: 3.62, z: 3.65, rot: Math.PI / 2, color: '#5d4230' },
      { id: 'f-play', type: 'play-gym', x: 4.85, z: 4.45, rot: 0, color: '#7f9384' },
      { id: 'f-bench', type: 'coat-bench', x: 6.25, z: 0.28, rot: 0, color: '#5d4230' },
      { id: 'f-washer', type: 'washer-tower', x: 10.78, z: 0.38, rot: 0, color: '#292b2f' },
      { id: 'f-out1', type: 'outdoor-lounge', x: 2.25, z: 6.62, rot: 0, color: '#9b5a38' },
    ],
  },

  'scandi-family': {
    name: 'Nordic Family Haven',
    floorStyle: 'natural-oak',
    wallStyle: 'sage-atelier',
    items: [
      { id: 'f-rug1', type: 'rug-nordic', x: 9.15, z: 7.35, rot: 0, color: '#efe9df' },
      { id: 'f-sofa3', type: 'sofa-3', x: 9.15, z: 6.58, rot: 0, color: '#efe9df' },
      { id: 'f-chair1', type: 'armchair', x: 7.45, z: 7.45, rot: 1.2, color: '#7f9384' },
      { id: 'f-coffee1', type: 'coffee-table', x: 9.15, z: 7.55, rot: 0, color: '#efe9df' },
      { id: 'f-tv1', type: 'tv-console', x: 9.15, z: 8.78, rot: Math.PI, color: '#c49a6c' },
      { id: 'f-play-liv', type: 'play-gym', x: 11.45, z: 7.55, rot: 0, color: '#dfc3bc' },
      { id: 'f-krun', type: 'kitchen-run', x: 10.56, z: 3.98, rot: -Math.PI / 2, color: '#efe9df' },
      { id: 'f-kisland', type: 'kitchen-island', x: 8.75, z: 3.85, rot: -Math.PI / 2, color: '#efe9df' },
      { id: 'f-dining', type: 'dining-set', x: 7.55, z: 4.95, rot: Math.PI / 2, color: '#c49a6c' },
      { id: 'f-monstera', type: 'plant-monstera', x: 6.85, z: 2.35, rot: 0, color: '#efe9df' },
      { id: 'f-bed3', type: 'king-bed', x: 1.15, z: 3.25, rot: Math.PI / 2, color: '#efe9df' },
      { id: 'f-ward3', type: 'wardrobe', x: 1.48, z: 0.36, rot: 0, color: '#efe9df' },
      { id: 'f-rug2', type: 'rug-nursery', x: 4.82, z: 3.85, rot: 0, color: '#eef1ec' },
      { id: 'f-crib', type: 'baby-crib', x: 6.02, z: 3.15, rot: -Math.PI / 2, color: '#c49a6c' },
      { id: 'f-change', type: 'changing-station', x: 6.12, z: 4.68, rot: -Math.PI / 2, color: '#efe9df' },
      { id: 'f-rocker', type: 'rocking-chair', x: 3.72, z: 4.55, rot: 0.85, color: '#7f9384' },
      { id: 'f-stroller', type: 'stroller', x: 7.85, z: 0.52, rot: -0.2, color: '#7f9384' },
      { id: 'f-washer', type: 'washer-tower', x: 10.78, z: 0.38, rot: 0, color: '#f3f2ef' },
      { id: 'f-out1', type: 'outdoor-lounge', x: 2.25, z: 6.62, rot: 0, color: '#efe9df' },
      { id: 'f-planter1', type: 'balcony-planter', x: 4.65, z: 7.18, rot: 0, color: '#7f9384' },
    ],
  },

  unfurnished: {
    name: 'Unfurnished Shell',
    floorStyle: 'natural-oak',
    wallStyle: 'gallery-alabaster',
    items: [],
  },
};
