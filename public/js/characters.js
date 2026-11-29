import * as THREE from 'three';

function createNameBadgeSprite(label, subtitle) {
  const c = document.createElement('canvas');
  c.width = 320;
  c.height = 96;
  const ctx = c.getContext('2d');

  // Pill background
  ctx.fillStyle = 'rgba(20, 19, 18, 0.78)';
  ctx.beginPath();
  ctx.roundRect(16, 14, 288, 68, 34);
  ctx.fill();

  ctx.strokeStyle = 'rgba(212, 175, 122, 0.65)';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.roundRect(16, 14, 288, 68, 34);
  ctx.stroke();

  ctx.fillStyle = '#f8f3eb';
  ctx.font = '600 28px "Plus Jakarta Sans", -apple-system, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(label, 160, 48);

  ctx.fillStyle = '#d4af7a';
  ctx.font = '500 17px "Plus Jakarta Sans", -apple-system, sans-serif';
  ctx.fillText(subtitle, 160, 70);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  const mat = new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: true });
  const sprite = new THREE.Sprite(mat);
  sprite.scale.set(0.68, 0.21, 1);
  return sprite;
}

function addCharacterShadow(group, radius = 0.28) {
  const c = document.createElement('canvas');
  c.width = 64;
  c.height = 64;
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(32, 32, 4, 32, 32, 30);
  g.addColorStop(0, 'rgba(18,14,10,0.38)');
  g.addColorStop(1, 'rgba(18,14,10,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 64, 64);
  const tex = new THREE.CanvasTexture(c);
  const m = new THREE.Mesh(
    new THREE.PlaneGeometry(radius * 2.4, radius * 2.4),
    new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false })
  );
  m.rotation.x = -Math.PI / 2;
  m.position.y = 0.01;
  group.add(m);
}

function buildAdultFigure({ id, name, role, height, skinHex, topHex, pantsHex, shoeHex, isWoman }) {
  const group = new THREE.Group();
  group.userData = {
    isCharacter: true,
    isFurniture: true, // Allows smooth click-selection, floor dragging & rotation!
    id,
    type: `person-${id}`,
    name,
    pose: 'standing',
    color: topHex,
  };

  addCharacterShadow(group, 0.3);

  const skinMat = new THREE.MeshStandardMaterial({ color: skinHex, roughness: 0.62 });
  const hairMat = new THREE.MeshStandardMaterial({ color: 0x1d1816, roughness: 0.55 });
  const topMat = new THREE.MeshStandardMaterial({ color: topHex, roughness: 0.74 });
  const pantsMat = new THREE.MeshStandardMaterial({ color: pantsHex, roughness: 0.78 });
  const shoeMat = new THREE.MeshStandardMaterial({ color: shoeHex, roughness: 0.5 });
  const eyeMat = new THREE.MeshBasicMaterial({ color: 0x181412 });
  const goldMat = new THREE.MeshStandardMaterial({ color: 0xd4af7a, roughness: 0.25, metalness: 0.85 });

  group.userData.primaryMat = topMat;

  const scale = height / 1.75;
  const body = new THREE.Group();
  body.scale.setScalar(scale);
  group.add(body);

  // Articulated Hip & Legs
  const leftLeg = new THREE.Group();
  leftLeg.position.set(-0.1, 0.86, 0);
  const lLegMesh = new THREE.Mesh(
    new THREE.CapsuleGeometry(isWoman ? 0.078 : 0.082, 0.66, 8, 16),
    pantsMat
  );
  lLegMesh.position.y = -0.38;
  lLegMesh.castShadow = true;
  leftLeg.add(lLegMesh);
  const lShoe = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.07, 0.22), shoeMat);
  lShoe.position.set(0, -0.81, 0.04);
  leftLeg.add(lShoe);
  body.add(leftLeg);

  const rightLeg = new THREE.Group();
  rightLeg.position.set(0.1, 0.86, 0);
  const rLegMesh = lLegMesh.clone();
  rightLeg.add(rLegMesh);
  const rShoe = lShoe.clone();
  rightLeg.add(rShoe);
  body.add(rightLeg);

  // Upper Torso
  const upperBody = new THREE.Group();
  upperBody.position.set(0, 0.86, 0);
  body.add(upperBody);

  const torsoGeo = isWoman
    ? new THREE.CylinderGeometry(0.165, 0.145, 0.54, 20)
    : new THREE.CylinderGeometry(0.195, 0.165, 0.56, 20);
  const torso = new THREE.Mesh(torsoGeo, topMat);
  torso.scale.set(1.06, 1, 0.72);
  torso.position.y = 0.28;
  torso.castShadow = true;
  upperBody.add(torso);

  // Soft shoulder cap
  const shoulders = new THREE.Mesh(
    new THREE.CapsuleGeometry(0.09, isWoman ? 0.24 : 0.31, 8, 16),
    topMat
  );
  shoulders.rotation.z = Math.PI / 2;
  shoulders.position.y = 0.51;
  shoulders.castShadow = true;
  upperBody.add(shoulders);

  // Neck & Expressive Head
  const headPivot = new THREE.Group();
  headPivot.position.set(0, 0.6, 0);
  upperBody.add(headPivot);

  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.058, 0.1, 14), skinMat);
  neck.position.y = 0.04;
  headPivot.add(neck);

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.125, 24, 20), skinMat);
  head.scale.set(0.94, 1.06, 0.96);
  head.position.y = 0.17;
  head.castShadow = true;
  headPivot.add(head);

  // Eyes
  for (const ex of [-0.042, 0.042]) {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.012, 10, 10), eyeMat);
    eye.position.set(ex, 0.185, 0.112);
    headPivot.add(eye);
  }

  // Hair & Distinctive Styling
  if (isWoman) {
    // Sunaina: lush dark crown hair + soft flowing shoulder waves + chic low chignon bun + gold earrings
    const hairCap = new THREE.Mesh(new THREE.SphereGeometry(0.132, 24, 20), hairMat);
    hairCap.position.set(0, 0.195, -0.018);
    headPivot.add(hairCap);

    const hairBun = new THREE.Mesh(new THREE.SphereGeometry(0.068, 16, 16), hairMat);
    hairBun.position.set(0, 0.14, -0.14);
    headPivot.add(hairBun);

    for (const sx of [-0.1, 0.1]) {
      const wave = new THREE.Mesh(new THREE.CapsuleGeometry(0.036, 0.16, 6, 12), hairMat);
      wave.position.set(sx, 0.09, 0.01);
      headPivot.add(wave);

      const earring = new THREE.Mesh(new THREE.TorusGeometry(0.014, 0.003, 6, 14), goldMat);
      earring.position.set(sx * 1.15, 0.145, 0.02);
      earring.rotation.y = Math.PI / 2;
      headPivot.add(earring);
    }
  } else {
    // Sahil: textured modern cropped dark hair + neat trimmed beard
    const hairTop = new THREE.Mesh(new THREE.SphereGeometry(0.13, 22, 18), hairMat);
    hairTop.scale.set(0.96, 0.88, 0.98);
    hairTop.position.set(0, 0.215, -0.012);
    headPivot.add(hairTop);

    const quiff = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.045, 0.09), hairMat);
    quiff.position.set(0, 0.285, 0.045);
    quiff.rotation.x = -0.2;
    headPivot.add(quiff);

    // Subtle neat beard along jawline
    const beard = new THREE.Mesh(
      new THREE.SphereGeometry(0.118, 18, 14, 0, Math.PI * 2, Math.PI * 0.52, Math.PI * 0.42),
      hairMat
    );
    beard.position.set(0, 0.155, 0.012);
    headPivot.add(beard);
  }

  // Articulated Arms
  const leftArm = new THREE.Group();
  leftArm.position.set(isWoman ? -0.205 : -0.235, 0.5, 0);
  const lSleeve = new THREE.Mesh(new THREE.CapsuleGeometry(0.048, 0.42, 8, 12), topMat);
  lSleeve.position.y = -0.22;
  lSleeve.castShadow = true;
  leftArm.add(lSleeve);
  const lHand = new THREE.Mesh(new THREE.SphereGeometry(0.042, 12, 12), skinMat);
  lHand.position.y = -0.46;
  leftArm.add(lHand);
  upperBody.add(leftArm);

  const rightArm = new THREE.Group();
  rightArm.position.set(isWoman ? 0.205 : 0.235, 0.5, 0);
  const rSleeve = lSleeve.clone();
  rightArm.add(rSleeve);
  const rHand = lHand.clone();
  rightArm.add(rHand);
  upperBody.add(rightArm);

  const badge = createNameBadgeSprite(name, role);
  badge.position.set(0, height + 0.26, 0);
  group.add(badge);

  group.userData.rig = { body, upperBody, headPivot, leftLeg, rightLeg, leftArm, rightArm, badge, baseHeight: height };
  return group;
}

function buildBabyFigure() {
  const group = new THREE.Group();
  group.userData = {
    isCharacter: true,
    isFurniture: true,
    id: 'baby',
    type: 'person-baby',
    name: 'Baby',
    pose: 'playing',
    color: '#e8d5b7',
  };

  addCharacterShadow(group, 0.22);

  const skinMat = new THREE.MeshStandardMaterial({ color: 0xdfb18b, roughness: 0.58 });
  const onesieMat = new THREE.MeshStandardMaterial({ color: 0xe8d5b7, roughness: 0.8 });
  const trimMat = new THREE.MeshStandardMaterial({ color: 0x8da394, roughness: 0.78 });
  const hairMat = new THREE.MeshStandardMaterial({ color: 0x201a17, roughness: 0.6 });
  const eyeMat = new THREE.MeshBasicMaterial({ color: 0x181412 });

  group.userData.primaryMat = onesieMat;

  const body = new THREE.Group();
  group.add(body);

  const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.115, 0.2, 10, 16), onesieMat);
  torso.position.y = 0.34;
  torso.castShadow = true;
  body.add(torso);

  const bib = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.11, 0.04, 16), trimMat);
  bib.position.y = 0.45;
  body.add(bib);

  const headPivot = new THREE.Group();
  headPivot.position.set(0, 0.49, 0);
  body.add(headPivot);

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.115, 22, 20), skinMat);
  head.position.y = 0.1;
  head.castShadow = true;
  headPivot.add(head);

  // Cute curl tuft on top
  const curl = new THREE.Mesh(new THREE.SphereGeometry(0.065, 14, 12), hairMat);
  curl.position.set(0, 0.19, -0.01);
  headPivot.add(curl);

  for (const ex of [-0.036, 0.036]) {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.012, 10, 10), eyeMat);
    eye.position.set(ex, 0.105, 0.102);
    headPivot.add(eye);
  }

  const leftArm = new THREE.Group();
  leftArm.position.set(-0.13, 0.43, 0);
  const lArmM = new THREE.Mesh(new THREE.CapsuleGeometry(0.036, 0.14, 8, 10), onesieMat);
  lArmM.position.y = -0.08;
  leftArm.add(lArmM);
  body.add(leftArm);

  const rightArm = new THREE.Group();
  rightArm.position.set(0.13, 0.43, 0);
  const rArmM = lArmM.clone();
  rightArm.add(rArmM);
  body.add(rightArm);

  const leftLeg = new THREE.Group();
  leftLeg.position.set(-0.065, 0.22, 0);
  const lLegM = new THREE.Mesh(new THREE.CapsuleGeometry(0.042, 0.14, 8, 10), trimMat);
  lLegM.position.y = -0.09;
  leftLeg.add(lLegM);
  body.add(leftLeg);

  const rightLeg = new THREE.Group();
  rightLeg.position.set(0.065, 0.22, 0);
  const rLegM = lLegM.clone();
  rightLeg.add(rLegM);
  body.add(rightLeg);

  const badge = createNameBadgeSprite('Baby', 'Little SuSa');
  badge.position.set(0, 0.92, 0);
  group.add(badge);

  group.userData.rig = { body, headPivot, leftArm, rightArm, leftLeg, rightLeg, badge, baseHeight: 0.72 };
  return group;
}

export function createFamilySystem(scene) {
  const familyGroup = new THREE.Group();
  familyGroup.name = 'SuSaFamily';
  scene.add(familyGroup);

  const sunaina = buildAdultFigure({
    id: 'sunaina',
    name: 'Sunaina',
    role: 'Mom · Interior Vision',
    height: 1.66,
    skinHex: 0xd59f79,
    topHex: '#c4745c',
    pantsHex: 0xefe9df,
    shoeHex: 0xc59d72,
    isWoman: true,
  });

  const sahil = buildAdultFigure({
    id: 'sahil',
    name: 'Sahil',
    role: 'Dad · Home Architect',
    height: 1.81,
    skinHex: 0xcf966f,
    topHex: '#6c7e70',
    pantsHex: 0x2f3338,
    shoeHex: 0xede8df,
    isWoman: false,
  });

  const baby = buildBabyFigure();

  const members = { sunaina, sahil, baby };

  // Default cozy placement in Living / Nursery
  sunaina.position.set(7.85, 0, 7.25);
  sunaina.rotation.y = 0.65;

  sahil.position.set(10.35, 0, 7.35);
  sahil.rotation.y = -0.75;

  baby.position.set(9.05, 0, 8.15);
  baby.rotation.y = -0.2;

  familyGroup.add(sunaina, sahil, baby);

  let showBadges = true;

  function applyPose(memberKey, pose) {
    const m = members[memberKey];
    if (!m) return;
    m.userData.pose = pose;
    const r = m.userData.rig;

    if (memberKey === 'baby') {
      if (pose === 'playing') {
        // Seated happily on rug with legs forward & arms up
        r.body.position.set(0, -0.14, 0);
        r.body.rotation.set(0, 0, 0);
        r.leftLeg.rotation.set(-1.35, 0.25, 0);
        r.rightLeg.rotation.set(-1.35, -0.25, 0);
        r.leftArm.rotation.set(-0.7, 0, 0.35);
        r.rightArm.rotation.set(-0.9, 0, -0.35);
        r.badge.position.y = 0.75;
      } else if (pose === 'sleeping') {
        // Lying peacefully (e.g. in crib, elevated to mattress height 0.43m)
        r.body.position.set(0, 0.45, 0);
        r.body.rotation.set(-Math.PI / 2, 0, 0);
        r.leftLeg.rotation.set(0, 0, 0);
        r.rightLeg.rotation.set(0, 0, 0);
        r.leftArm.rotation.set(0, 0, 0.2);
        r.rightArm.rotation.set(0, 0, -0.2);
        r.badge.position.y = 1.18;
      } else {
        // Standing toddler steps
        r.body.position.set(0, 0, 0);
        r.body.rotation.set(0, 0, 0);
        r.leftLeg.rotation.set(0, 0, 0);
        r.rightLeg.rotation.set(0, 0, 0);
        r.leftArm.rotation.set(0, 0, 0.25);
        r.rightArm.rotation.set(0, 0, -0.25);
        r.badge.position.y = 0.92;
      }
      return;
    }

    // Adult poses: 'standing', 'seated', 'waving'
    if (pose === 'seated') {
      r.body.position.y = -0.34;
      r.leftLeg.rotation.x = -1.42;
      r.rightLeg.rotation.x = -1.42;
      r.leftArm.rotation.set(-0.45, 0, 0.12);
      r.rightArm.rotation.set(-0.45, 0, -0.12);
      r.badge.position.y = r.baseHeight - 0.05;
    } else if (pose === 'waving') {
      r.body.position.y = 0;
      r.leftLeg.rotation.x = 0;
      r.rightLeg.rotation.x = 0;
      r.leftArm.rotation.set(0, 0, 0.08);
      r.rightArm.rotation.set(-2.35, 0, -0.25);
      r.badge.position.y = r.baseHeight + 0.26;
    } else {
      r.body.position.y = 0;
      r.leftLeg.rotation.x = 0;
      r.rightLeg.rotation.x = 0;
      r.leftArm.rotation.set(0, 0, 0.08);
      r.rightArm.rotation.set(0, 0, -0.08);
      r.badge.position.y = r.baseHeight + 0.26;
    }
  }

  applyPose('sunaina', 'standing');
  applyPose('sahil', 'standing');
  applyPose('baby', 'playing');

  const SCENE_PRESETS = {
    'living-evening': {
      sunaina: { visible: true, x: 8.65, z: 6.72, rot: 0, pose: 'seated' },
      sahil: { visible: true, x: 9.65, z: 6.72, rot: 0, pose: 'seated' },
      baby: { visible: true, x: 9.1, z: 8.18, rot: 3.1, pose: 'playing' },
    },
    'kitchen-morning': {
      sunaina: { visible: true, x: 9.35, z: 3.35, rot: -Math.PI / 2, pose: 'standing' },
      sahil: { visible: true, x: 7.75, z: 3.45, rot: Math.PI / 2, pose: 'waving' },
      baby: { visible: true, x: 9.25, z: 4.35, rot: -0.4, pose: 'standing' },
    },
    'nursery-bedtime': {
      sunaina: { visible: true, x: 5.18, z: 3.18, rot: Math.PI / 2, pose: 'standing' },
      sahil: { visible: true, x: 4.95, z: 3.85, rot: 1.1, pose: 'standing' },
      baby: { visible: true, x: 6.02, z: 3.15, rot: 0, pose: 'sleeping' },
    },
    'loggia-sunset': {
      sunaina: { visible: true, x: 1.68, z: 6.62, rot: 0.15, pose: 'seated' },
      sahil: { visible: true, x: 2.84, z: 6.62, rot: -0.15, pose: 'seated' },
      baby: { visible: true, x: 3.72, z: 6.68, rot: -0.5, pose: 'standing' },
    },
  };

  function applyFamilyScene(presetKey) {
    const p = SCENE_PRESETS[presetKey];
    if (!p) return;
    for (const key of ['sunaina', 'sahil', 'baby']) {
      const cfg = p[key];
      const m = members[key];
      m.visible = cfg.visible;
      m.position.set(cfg.x, 0, cfg.z);
      m.rotation.y = cfg.rot;
      applyPose(key, cfg.pose);
    }
  }

  function setBadgesVisible(vis) {
    showBadges = vis;
    for (const m of Object.values(members)) {
      m.userData.rig.badge.visible = vis;
    }
  }

  function update(elapsed) {
    // Gentle lifelike breathing, head turn & baby play bounce
    for (const [key, m] of Object.entries(members)) {
      if (!m.visible) continue;
      const r = m.userData.rig;
      const phase = key === 'sunaina' ? 0 : key === 'sahil' ? 2.1 : 4.2;

      if (key === 'baby') {
        if (m.userData.pose === 'playing') {
          r.leftArm.rotation.x = -0.7 + Math.sin(elapsed * 3.4 + phase) * 0.25;
          r.rightArm.rotation.x = -0.9 + Math.cos(elapsed * 3.4 + phase) * 0.25;
          r.headPivot.rotation.y = Math.sin(elapsed * 1.5) * 0.22;
        } else if (m.userData.pose === 'standing') {
          r.headPivot.rotation.y = Math.sin(elapsed * 1.4) * 0.2;
          r.body.position.y = Math.abs(Math.sin(elapsed * 2.5)) * 0.015;
        }
      } else {
        r.headPivot.rotation.y = Math.sin(elapsed * 0.85 + phase) * 0.14;
        r.headPivot.rotation.x = Math.sin(elapsed * 0.55 + phase) * 0.04;
        if (m.userData.pose === 'waving') {
          r.rightArm.rotation.z = -0.28 + Math.sin(elapsed * 5.2) * 0.26;
        } else if (m.userData.pose === 'standing') {
          r.upperBody.position.y = 0.86 + Math.sin(elapsed * 1.8 + phase) * 0.006;
        }
      }
    }
  }

  function serialize() {
    const out = {};
    for (const [k, m] of Object.entries(members)) {
      out[k] = {
        visible: m.visible,
        x: +m.position.x.toFixed(3),
        z: +m.position.z.toFixed(3),
        rot: +m.rotation.y.toFixed(3),
        pose: m.userData.pose,
      };
    }
    return out;
  }

  function restore(data) {
    if (!data) return;
    for (const k of ['sunaina', 'sahil', 'baby']) {
      if (!data[k]) continue;
      const c = data[k];
      members[k].visible = Boolean(c.visible);
      members[k].position.set(c.x ?? 8, 0, c.z ?? 7);
      members[k].rotation.y = c.rot ?? 0;
      applyPose(k, c.pose || 'standing');
    }
  }

  return {
    familyGroup,
    members,
    applyPose,
    applyFamilyScene,
    setBadgesVisible,
    getBadgesVisible: () => showBadges,
    update,
    serialize,
    restore,
  };
}
