import * as THREE from 'three';
import { ROOMS, APARTMENT_META } from './floorplanData.js?v=2.5';
import { createEnvironmentTexture } from './textures.js?v=2.5';

function makeSoftParticleTexture(isDroplet = false) {
  const c = document.createElement('canvas');
  c.width = 64;
  c.height = 64;
  const ctx = c.getContext('2d');
  if (isDroplet) {
    const g = ctx.createRadialGradient(32, 32, 1, 32, 32, 26);
    g.addColorStop(0, 'rgba(225, 245, 255, 0.95)');
    g.addColorStop(0.5, 'rgba(190, 230, 250, 0.45)');
    g.addColorStop(1, 'rgba(190, 230, 250, 0)');
    ctx.save();
    ctx.translate(32, 32);
    ctx.scale(0.45, 1.35);
    ctx.translate(-32, -32);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 64, 64);
    ctx.restore();
  } else {
    const g = ctx.createRadialGradient(32, 32, 2, 32, 32, 30);
    g.addColorStop(0, 'rgba(255, 252, 248, 0.28)');
    g.addColorStop(0.6, 'rgba(245, 245, 248, 0.12)');
    g.addColorStop(1, 'rgba(245, 245, 248, 0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 64, 64);
  }
  return new THREE.CanvasTexture(c);
}

export function createSmartHomeEffects(scene, renderer, apartment) {
  // 1. Sky, Sun & Hemisphere Lighting
  const hemiLight = new THREE.HemisphereLight(0xfff6ea, 0xc8baa6, 0.95);
  hemiLight.position.set(6.5, 12, 4.5);
  scene.add(hemiLight);

  const sunLight = new THREE.DirectionalLight(0xffdfba, 2.2);
  sunLight.position.set(-7.5, 11.5, 13.5); // Streams across SW Loggia & panoramic glass!
  sunLight.target.position.set(7.2, 0, 4.5);
  sunLight.castShadow = true;
  sunLight.shadow.mapSize.set(2048, 2048);
  sunLight.shadow.camera.near = 1;
  sunLight.shadow.camera.far = 36;
  sunLight.shadow.camera.left = -11;
  sunLight.shadow.camera.right = 11;
  sunLight.shadow.camera.top = 11;
  sunLight.shadow.camera.bottom = -11;
  sunLight.shadow.bias = -0.0005;
  sunLight.shadow.normalBias = 0.02;
  scene.add(sunLight);
  scene.add(sunLight.target);

  // Subtle fill directional light so shadowed corners remain legible and architectural
  const fillLight = new THREE.DirectionalLight(0xd9e6ff, 0.45);
  fillLight.position.set(16, 9, -6);
  scene.add(fillLight);

  // 2. Room PointLights
  const roomLights = new Map();
  const roomStates = {};
  let masterBrightness = 1.0;

  for (const room of ROOMS) {
    const lights = [];
    roomStates[room.id] = true;
    for (const lp of room.lightPos) {
      const pl = new THREE.PointLight(lp.color, lp.intensity * 0.42, 7.2, 1.75);
      pl.position.set(lp.x, APARTMENT_META.wallHeight - 0.18, lp.z);
      pl.castShadow = false; // Keep 60fps silky smooth across many room lights
      pl.userData.baseIntensity = lp.intensity * 0.42;
      scene.add(pl);
      lights.push(pl);
    }
    roomLights.set(room.id, lights);
  }

  let currentTimeOfDay = 'golden';
  let currentEnvTex = null;

  function setTimeOfDay(mode) {
    currentTimeOfDay = mode;
    if (currentEnvTex) currentEnvTex.dispose();
    currentEnvTex = createEnvironmentTexture(renderer, mode);
    scene.environment = currentEnvTex;

    const configs = {
      morning: {
        bg: 0xdce9f5,
        sunColor: 0xfff3de,
        sunInt: 2.35,
        sunPos: [14, 13, 8],
        hemiSky: 0xebf4ff,
        hemiGround: 0xd0c3b0,
        hemiInt: 1.15,
        envInt: 0.85,
      },
      golden: {
        bg: 0xd8c3b0,
        sunColor: 0xffcfa0,
        sunInt: 2.5,
        sunPos: [-8.5, 8.2, 13.5],
        hemiSky: 0xffe8cc,
        hemiGround: 0xbda88e,
        hemiInt: 0.9,
        envInt: 0.8,
      },
      evening: {
        bg: 0x1d2438,
        sunColor: 0x9b7bb8,
        sunInt: 0.45,
        sunPos: [-10, 4.5, 12],
        hemiSky: 0x47537a,
        hemiGround: 0x2c2522,
        hemiInt: 0.42,
        envInt: 0.45,
      },
      night: {
        bg: 0x0b0f1c,
        sunColor: 0x6c88c4,
        sunInt: 0.22,
        sunPos: [-9, 9, 12],
        hemiSky: 0x222c4a,
        hemiGround: 0x161418,
        hemiInt: 0.28,
        envInt: 0.3,
      },
    };

    const cfg = configs[mode] || configs.golden;
    scene.background = new THREE.Color(cfg.bg);
    scene.fog = new THREE.FogExp2(cfg.bg, 0.012);
    sunLight.color.setHex(cfg.sunColor);
    sunLight.intensity = cfg.sunInt;
    sunLight.position.set(...cfg.sunPos);
    hemiLight.color.setHex(cfg.hemiSky);
    hemiLight.groundColor.setHex(cfg.hemiGround);
    hemiLight.intensity = cfg.hemiInt;
    scene.environmentIntensity = cfg.envInt;

    refreshLightingMeshes();
  }

  let furnitureGroupRef = null;
  function bindFurnitureGroup(fg) {
    furnitureGroupRef = fg;
    refreshLightingMeshes();
  }

  function refreshLightingMeshes() {
    const nightBoost = currentTimeOfDay === 'night' || currentTimeOfDay === 'evening' ? 1.45 : 0.85;

    for (const [roomId, lights] of roomLights.entries()) {
      const on = Boolean(roomStates[roomId]);
      for (const pl of lights) {
        pl.intensity = on ? pl.userData.baseIntensity * masterBrightness * nightBoost : 0;
      }
    }

    for (const sb of apartment.spotBezels) {
      const on = Boolean(roomStates[sb.roomId]);
      sb.mesh.material.emissiveIntensity = on ? 1.5 * masterBrightness : 0.04;
    }

    const bathOn = Boolean(roomStates.bad);
    apartment.mirrorHaloMat.emissiveIntensity = bathOn ? 1.8 * masterBrightness : 0.05;
    apartment.showerNicheGlow.material.emissiveIntensity =
      bathOn || showerOn ? 1.5 * masterBrightness : 0.05;

    if (furnitureGroupRef) {
      const anyMainLight = Object.values(roomStates).some(Boolean);
      furnitureGroupRef.traverse((obj) => {
        if (obj.isMesh && obj.userData.isLampGlow) {
          obj.material.emissiveIntensity = anyMainLight ? 1.5 * masterBrightness : 0.0;
        }
      });
    }
  }

  function setRoomLight(roomId, isOn) {
    roomStates[roomId] = Boolean(isOn);
    refreshLightingMeshes();
  }

  function setAllLights(isOn) {
    for (const k of Object.keys(roomStates)) {
      roomStates[k] = Boolean(isOn);
    }
    refreshLightingMeshes();
  }

  function setBrightness(val) {
    masterBrightness = Math.max(0.1, Math.min(2.0, val));
    refreshLightingMeshes();
  }

  // 3. Live 65" OLED Smart TV System
  const tvCanvas = document.createElement('canvas');
  tvCanvas.width = 512;
  tvCanvas.height = 288;
  const tvCtx = tvCanvas.getContext('2d');
  const tvTexture = new THREE.CanvasTexture(tvCanvas);
  tvTexture.colorSpace = THREE.SRGBColorSpace;

  const tvGlowLight = new THREE.PointLight(0xff9c54, 0, 5.2, 1.6);
  tvGlowLight.position.set(9.25, 1.15, 8.35);
  scene.add(tvGlowLight);

  let tvOn = true;
  let tvChannel = 0; // 0: Cozy Fireplace, 1: Alpine Cinema, 2: Baby Lullaby Stars, 3: Gallery Art Frame
  const TV_CHANNELS = [
    'Alpine Hearth Fireplace',
    'Dolomites Dusk Cinema',
    'Baby Starlight Lullaby',
    'SuSa Art Frame · Berlin',
  ];

  function drawTvFrame(t) {
    const w = tvCanvas.width;
    const h = tvCanvas.height;

    if (!tvOn) {
      tvCtx.fillStyle = '#090a0d';
      tvCtx.fillRect(0, 0, w, h);
      tvTexture.needsUpdate = true;
      return;
    }

    if (tvChannel === 0) {
      // Channel 0: Warm Dancing Fireplace
      const bg = tvCtx.createLinearGradient(0, 0, 0, h);
      bg.addColorStop(0, '#160b07');
      bg.addColorStop(0.65, '#3b160a');
      bg.addColorStop(1, '#1e0d07');
      tvCtx.fillStyle = bg;
      tvCtx.fillRect(0, 0, w, h);

      // Glowing logs
      tvCtx.fillStyle = '#2c160e';
      tvCtx.fillRect(110, 225, 292, 32);
      tvCtx.fillStyle = '#ff5719';
      tvCtx.globalAlpha = 0.55 + Math.sin(t * 7) * 0.15;
      tvCtx.fillRect(135, 232, 240, 14);
      tvCtx.globalAlpha = 1;

      // Animated flames
      for (let i = 0; i < 16; i++) {
        const fx = 135 + i * 16 + Math.sin(t * 4.5 + i) * 6;
        const fh = 65 + Math.sin(t * 6.2 + i * 1.7) * 35 + (i % 3) * 18;
        const grad = tvCtx.createRadialGradient(fx, 228, 4, fx, 228 - fh * 0.5, fh);
        grad.addColorStop(0, 'rgba(255, 245, 185, 0.95)');
        grad.addColorStop(0.45, 'rgba(255, 138, 36, 0.78)');
        grad.addColorStop(1, 'rgba(210, 35, 10, 0)');
        tvCtx.fillStyle = grad;
        tvCtx.beginPath();
        tvCtx.ellipse(fx, 225 - fh * 0.42, 26, fh * 0.65, 0, 0, Math.PI * 2);
        tvCtx.fill();
      }
      tvGlowLight.color.setHex(0xff8e42);
      tvGlowLight.intensity = 2.6 + Math.sin(t * 9.5) * 0.45;
    } else if (tvChannel === 1) {
      // Channel 1: Widescreen Architectural Nature Cinema
      const sky = tvCtx.createLinearGradient(0, 0, 0, h);
      sky.addColorStop(0, '#1e3c64');
      sky.addColorStop(0.55, '#d88c6c');
      sky.addColorStop(1, '#243548');
      tvCtx.fillStyle = sky;
      tvCtx.fillRect(0, 0, w, h);

      // Glowing setting sun
      const sx = 256 + Math.sin(t * 0.35) * 45;
      tvCtx.fillStyle = 'rgba(255, 232, 185, 0.9)';
      tvCtx.beginPath();
      tvCtx.arc(sx, 128, 34, 0, Math.PI * 2);
      tvCtx.fill();

      // Parallax mountain ridges
      tvCtx.fillStyle = '#2b384e';
      tvCtx.beginPath();
      tvCtx.moveTo(0, 210);
      for (let x = 0; x <= w; x += 32) {
        const y = 152 + Math.sin(x * 0.02 + t * 0.25) * 28 + Math.cos(x * 0.045) * 16;
        tvCtx.lineTo(x, y);
      }
      tvCtx.lineTo(w, h);
      tvCtx.lineTo(0, h);
      tvCtx.fill();

      // Cinema letterbox bars
      tvCtx.fillStyle = '#050507';
      tvCtx.fillRect(0, 0, w, 28);
      tvCtx.fillRect(0, h - 28, w, 28);

      tvGlowLight.color.setHex(0x9bb8e8);
      tvGlowLight.intensity = 2.1;
    } else if (tvChannel === 2) {
      // Channel 2: Baby Starlight Lullaby
      const night = tvCtx.createLinearGradient(0, 0, 0, h);
      night.addColorStop(0, '#161d38');
      night.addColorStop(1, '#2d284c');
      tvCtx.fillStyle = night;
      tvCtx.fillRect(0, 0, w, h);

      // Crescent moon
      tvCtx.fillStyle = '#ffe59e';
      tvCtx.beginPath();
      tvCtx.arc(370, 95, 42, 0, Math.PI * 2);
      tvCtx.fill();
      tvCtx.fillStyle = '#1c203e';
      tvCtx.beginPath();
      tvCtx.arc(388, 84, 36, 0, Math.PI * 2);
      tvCtx.fill();

      // Floating golden stars & sleepy clouds
      for (let i = 0; i < 20; i++) {
        const px = ((i * 73 + t * 18) % (w + 40)) - 20;
        const py = 40 + ((i * 47) % 185) + Math.sin(t * 2 + i) * 6;
        const r = 3 + (i % 3) * 2;
        tvCtx.fillStyle = `rgba(255, 232, 165, ${0.5 + 0.45 * Math.sin(t * 3 + i)})`;
        tvCtx.beginPath();
        tvCtx.arc(px, py, r, 0, Math.PI * 2);
        tvCtx.fill();
      }

      tvGlowLight.color.setHex(0xb8a8ff);
      tvGlowLight.intensity = 1.9;
    } else {
      // Channel 3: SuSa Gallery Art Mode
      tvCtx.fillStyle = '#f3ede2';
      tvCtx.fillRect(0, 0, w, h);
      tvCtx.strokeStyle = '#d4c8b4';
      tvCtx.lineWidth = 18;
      tvCtx.strokeRect(9, 9, w - 18, h - 18);

      tvCtx.fillStyle = '#c87c5b';
      tvCtx.beginPath();
      tvCtx.arc(210, 145, 75, 0, Math.PI * 2);
      tvCtx.fill();

      tvCtx.fillStyle = '#2d3b36';
      tvCtx.fillRect(245, 90, 125, 115);

      tvCtx.fillStyle = '#4a433c';
      tvCtx.font = '500 16px sans-serif';
      tvCtx.fillText('SuSa Residence · Berlin 18°C', 42, 252);

      tvGlowLight.color.setHex(0xffe9cf);
      tvGlowLight.intensity = 1.6;
    }

    tvTexture.needsUpdate = true;
  }

  function syncTvMeshes() {
    let foundPos = null;
    let foundDir = null;
    if (furnitureGroupRef) {
      furnitureGroupRef.traverse((obj) => {
        if (obj.isMesh && obj.userData.isTvScreen) {
          obj.material.map = tvTexture;
          obj.material.emissiveMap = tvTexture;
          obj.material.emissiveIntensity = tvOn ? 1.15 : 0.0;
          obj.material.color.setHex(tvOn ? 0xffffff : 0x0c0e12);
          obj.material.needsUpdate = true;
          if (!foundPos) {
            foundPos = new THREE.Vector3();
            foundDir = new THREE.Vector3();
            obj.getWorldPosition(foundPos);
            obj.getWorldDirection(foundDir);
          }
        }
      });
    }
    if (foundPos && foundDir && tvOn) {
      tvGlowLight.position.set(
        foundPos.x + foundDir.x * 0.55,
        foundPos.y + 0.08,
        foundPos.z + foundDir.z * 0.55
      );
    } else if (!tvOn) {
      tvGlowLight.intensity = 0;
    }
  }

  function setTvState(isOn, channelIdx = tvChannel) {
    tvOn = Boolean(isOn);
    tvChannel = ((channelIdx % TV_CHANNELS.length) + TV_CHANNELS.length) % TV_CHANNELS.length;
    drawTvFrame(0);
    syncTvMeshes();
    updateAudioState();
  }

  // 4. Spa Walk-In Rain Shower Particle & Steam System
  let showerOn = false;
  const DROP_COUNT = 320;
  const dropGeo = new THREE.BufferGeometry();
  const dropPositions = new Float32Array(DROP_COUNT * 3);
  const dropSpeeds = new Float32Array(DROP_COUNT);
  const nozzle = apartment.showerNozzlePos;

  for (let i = 0; i < DROP_COUNT; i++) {
    dropPositions[i * 3] = nozzle.x + (Math.random() - 0.5) * 0.28;
    dropPositions[i * 3 + 1] = Math.random() * nozzle.y;
    dropPositions[i * 3 + 2] = nozzle.z + (Math.random() - 0.5) * 0.28;
    dropSpeeds[i] = 2.6 + Math.random() * 1.4;
  }
  dropGeo.setAttribute('position', new THREE.BufferAttribute(dropPositions, 3));

  const dropMat = new THREE.PointsMaterial({
    size: 0.055,
    map: makeSoftParticleTexture(true),
    transparent: true,
    opacity: 0.78,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const waterPoints = new THREE.Points(dropGeo, dropMat);
  waterPoints.visible = false;
  scene.add(waterPoints);

  // Rising warm spa steam mist puffs
  const STEAM_COUNT = 46;
  const steamGeo = new THREE.BufferGeometry();
  const steamPositions = new Float32Array(STEAM_COUNT * 3);
  for (let i = 0; i < STEAM_COUNT; i++) {
    steamPositions[i * 3] = 12.15 + (Math.random() - 0.5) * 0.9;
    steamPositions[i * 3 + 1] = 0.15 + Math.random() * 2.1;
    steamPositions[i * 3 + 2] = 5.15 + (Math.random() - 0.5) * 0.9;
  }
  steamGeo.setAttribute('position', new THREE.BufferAttribute(steamPositions, 3));

  const steamMat = new THREE.PointsMaterial({
    size: 0.48,
    map: makeSoftParticleTexture(false),
    transparent: true,
    opacity: 0.36,
    depthWrite: false,
  });
  const steamPoints = new THREE.Points(steamGeo, steamMat);
  steamPoints.visible = false;
  scene.add(steamPoints);

  function setShowerState(isOn) {
    showerOn = Boolean(isOn);
    waterPoints.visible = showerOn;
    steamPoints.visible = showerOn;
    // Wet glossy shower tile reflection when shower is running
    apartment.showerFloorMat.roughness = showerOn ? 0.06 : 0.32;
    apartment.showerFloorMat.metalness = showerOn ? 0.26 : 0.1;
    apartment.showerFloorMat.needsUpdate = true;
    refreshLightingMeshes();
    updateAudioState();
  }

  // 5. Optional Soothing Procedural WebAudio Soundscape (Shower Rain + Ambient Warmth)
  let audioEnabled = false;
  let audioCtx = null;
  let showerGain = null;
  let tvHumGain = null;

  function ensureAudio() {
    if (audioCtx) return;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    audioCtx = new AudioCtx();

    // Gentle filtered white-noise buffer for realistic rain shower acoustics
    const bufSize = audioCtx.sampleRate * 2;
    const noiseBuf = audioCtx.createBuffer(1, bufSize, audioCtx.sampleRate);
    const data = noiseBuf.getChannelData(0);
    for (let i = 0; i < bufSize; i++) {
      data[i] = (Math.random() * 2 - 1) * 0.35;
    }
    const noiseSrc = audioCtx.createBufferSource();
    noiseSrc.buffer = noiseBuf;
    noiseSrc.loop = true;

    const filter = audioCtx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 1350;
    filter.Q.value = 0.65;

    showerGain = audioCtx.createGain();
    showerGain.gain.value = 0;
    noiseSrc.connect(filter);
    filter.connect(showerGain);
    showerGain.connect(audioCtx.destination);
    noiseSrc.start();

    // Soft warm chord pad when TV ambiance is active
    const osc = audioCtx.createOscillator();
    osc.type = 'sine';
    osc.frequency.value = 174.61; // soothing F3 harmonic
    tvHumGain = audioCtx.createGain();
    tvHumGain.gain.value = 0;
    osc.connect(tvHumGain);
    tvHumGain.connect(audioCtx.destination);
    osc.start();
  }

  function updateAudioState() {
    if (!audioCtx) return;
    if (audioCtx.state === 'suspended' && audioEnabled) {
      audioCtx.resume().catch(() => {});
    }
    const now = audioCtx.currentTime;
    if (showerGain) {
      showerGain.gain.setTargetAtTime(audioEnabled && showerOn ? 0.09 : 0, now, 0.25);
    }
    if (tvHumGain) {
      tvHumGain.gain.setTargetAtTime(audioEnabled && tvOn ? 0.018 : 0, now, 0.25);
    }
  }

  function setAudioEnabled(on) {
    audioEnabled = Boolean(on);
    if (audioEnabled) ensureAudio();
    updateAudioState();
  }

  let lastTvDraw = -1;
  function update(elapsed, dt) {
    // Update OLED TV at ~24fps to keep GPU ultra-light
    if (tvOn && elapsed - lastTvDraw > 0.04) {
      lastTvDraw = elapsed;
      drawTvFrame(elapsed);
      syncTvMeshes();
    }

    // Animate Rain Shower droplets & steam mist
    if (showerOn) {
      const pos = dropGeo.attributes.position.array;
      for (let i = 0; i < DROP_COUNT; i++) {
        pos[i * 3 + 1] -= dropSpeeds[i] * dt;
        if (pos[i * 3 + 1] < 0.02) {
          pos[i * 3] = nozzle.x + (Math.random() - 0.5) * 0.29;
          pos[i * 3 + 1] = nozzle.y - Math.random() * 0.08;
          pos[i * 3 + 2] = nozzle.z + (Math.random() - 0.5) * 0.29;
        }
      }
      dropGeo.attributes.position.needsUpdate = true;

      const sPos = steamGeo.attributes.position.array;
      for (let i = 0; i < STEAM_COUNT; i++) {
        sPos[i * 3 + 1] += 0.22 * dt;
        sPos[i * 3] += Math.sin(elapsed + i) * 0.04 * dt;
        if (sPos[i * 3 + 1] > 2.25) {
          sPos[i * 3] = 12.15 + (Math.random() - 0.5) * 0.85;
          sPos[i * 3 + 1] = 0.12;
          sPos[i * 3 + 2] = 5.15 + (Math.random() - 0.5) * 0.85;
        }
      }
      steamGeo.attributes.position.needsUpdate = true;
    }
  }

  // Initialize golden hour ambiance
  setTimeOfDay('golden');
  drawTvFrame(0);

  return {
    tvTexture,
    TV_CHANNELS,
    bindFurnitureGroup,
    setTimeOfDay,
    getTimeOfDay: () => currentTimeOfDay,
    setRoomLight,
    setAllLights,
    getRoomStates: () => ({ ...roomStates }),
    setBrightness,
    getBrightness: () => masterBrightness,
    setTvState,
    getTvState: () => ({ tvOn, tvChannel, channelName: TV_CHANNELS[tvChannel] }),
    setShowerState,
    isShowerOn: () => showerOn,
    setAudioEnabled,
    isAudioEnabled: () => audioEnabled,
    refreshLightingMeshes,
    syncTvMeshes,
    update,
  };
}
