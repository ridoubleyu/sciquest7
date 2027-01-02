import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

export const EXPEDITION_AVATAR_MODEL_URL = '/assets/models/sciquest7-explorer.glb.gz.b64';

export const EXPEDITION_WORLD_SCALE = 0.04;
export const expeditionMapToWorld = (x, y) => ({ x: Number(x) * EXPEDITION_WORLD_SCALE, z: -Number(y) * EXPEDITION_WORLD_SCALE });
export const expeditionWorldToMap = (x, z) => ({ x: Number(x) / EXPEDITION_WORLD_SCALE, y: -Number(z) / EXPEDITION_WORLD_SCALE });
export function expeditionCameraRelativeInput(horizontal, vertical, yaw) {
  const forward = -Number(vertical || 0);
  const side = Number(horizontal || 0);
  const angle = Number.isFinite(Number(yaw)) ? Number(yaw) : 0;
  return { dx: side * Math.cos(angle) + forward * Math.sin(angle), dy: side * Math.sin(angle) - forward * Math.cos(angle) };
}

const MAP = Object.freeze({ width: 3800, height: 2600 });
const clamp = (v, min, max) => Math.max(min, Math.min(max, v));
const point = (x, y) => {
  const p = expeditionMapToWorld(x, y);
  return new THREE.Vector3(p.x, 0, p.z);
};
const heightAt = (x, z) => 0.32 * Math.sin(x * .12) + .24 * Math.cos(z * .17) + .12 * Math.sin((x + z) * .23);
const yawFor = (direction) => ({ up: 0, right: Math.PI / 2, down: Math.PI, left: -Math.PI / 2 }[direction] ?? Math.PI);
const mat = (color, roughness = .86, extra = {}) => new THREE.MeshStandardMaterial({ color, roughness, ...extra });

function randomSource(seed) {
  let value = seed >>> 0;
  return () => {
    value += 0x6D2B79F5;
    let next = value;
    next = Math.imul(next ^ (next >>> 15), next | 1);
    next ^= next + Math.imul(next ^ (next >>> 7), next | 61);
    return ((next ^ (next >>> 14) >>> 0) >>> 0) / 4294967296;
  };
}

function makeSurfaceTexture(ownerDocument, kind, baseColor, accentColor, seed) {
  const canvas = ownerDocument.createElement('canvas');
  canvas.width = 256; canvas.height = 256;
  const context = canvas.getContext('2d');
  const random = randomSource(seed || 9137);
  context.fillStyle = baseColor; context.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 1800; i += 1) {
    const alpha = .025 + random() * .075;
    context.fillStyle = 'rgba(255,255,255,' + alpha.toFixed(3) + ')';
    const size = 1 + random() * (kind === 'stone' ? 3.5 : 2);
    context.fillRect(random() * 256, random() * 256, size, size);
  }
  if (kind === 'fabric') {
    context.strokeStyle = 'rgba(112,84,49,.13)'; context.lineWidth = 1;
    for (let y = 0; y < 256; y += 6) { context.beginPath(); context.moveTo(0, y); context.lineTo(256, y); context.stroke(); }
    context.strokeStyle = 'rgba(255,250,226,.18)';
    for (let x = 0; x < 256; x += 6) { context.beginPath(); context.moveTo(x, 0); context.lineTo(x, 256); context.stroke(); }
  } else if (kind === 'wood') {
    context.strokeStyle = 'rgba(64,39,22,.2)';
    for (let i = 0; i < 34; i += 1) {
      const y = random() * 256;
      context.lineWidth = .5 + random() * 2;
      context.beginPath(); context.moveTo(0, y); context.bezierCurveTo(80, y - 8, 176, y + 8, 256, y - 4); context.stroke();
    }
  } else if (kind === 'stone') {
    for (let i = 0; i < 210; i += 1) {
      context.fillStyle = random() > .5 ? 'rgba(35,55,43,.13)' : 'rgba(255,255,255,.15)';
      context.beginPath(); context.arc(random() * 256, random() * 256, 1 + random() * 3.8, 0, Math.PI * 2); context.fill();
    }
  } else {
    context.strokeStyle = 'rgba(72,61,42,.13)'; context.lineWidth = 2;
    for (let i = 0; i < 42; i += 1) {
      const y = random() * 256;
      context.beginPath(); context.moveTo(0, y); context.bezierCurveTo(85, y + 12, 160, y - 12, 256, y + 6); context.stroke();
    }
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = THREE.RepeatWrapping; texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(kind === 'fabric' ? 2.5 : 3.5, kind === 'wood' ? 1.4 : 2.5);
  texture.generateMipmaps = true;
  texture.needsUpdate = true;
  return texture;
}

function buildTreeLayout() {
  const random = randomSource(20261230);
  const entries = [];
  for (let i = 0; i < 76; i += 1) {
    const x = 60 + random() * 3680;
    const y = 80 + random() * 2440;
    const baseDist = Math.hypot(x - 520, y - 1290);
    const roadCorridor = Math.abs(y - (1280 - (x - 520) * .12)) < 145;
    const gateClearance = Math.hypot(x - 2220, y - 900) < 165 || Math.hypot(x - 2800, y - 1250) < 165;
    if (baseDist < 420 || roadCorridor || gateClearance) continue;
    entries.push(Object.freeze({ x, y, scale: .68 + random() * .75 }));
  }
  return Object.freeze(entries);
}

export const EXPEDITION_TREE_LAYOUT = buildTreeLayout();

function ribbon(curve, width, material, lift = .1, segments = 140) {
  const vertices = [], indices = [];
  for (let i = 0; i <= segments; i += 1) {
    const t = i / segments;
    const p = curve.getPointAt(t);
    const tangent = curve.getTangentAt(t).normalize();
    const normal = new THREE.Vector3(-tangent.z, 0, tangent.x).normalize();
    const y = heightAt(p.x, p.z) + lift;
    const left = p.clone().addScaledVector(normal, width / 2);
    const right = p.clone().addScaledVector(normal, -width / 2);
    vertices.push(left.x, y, left.z, right.x, y, right.z);
    if (i < segments) {
      const n = i * 2;
      indices.push(n, n + 1, n + 2, n + 1, n + 3, n + 2);
    }
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  const mesh = new THREE.Mesh(geometry, material);
  mesh.receiveShadow = true;
  return mesh;
}

function box(parent, position, size, material, rotation = 0) {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(size[0], size[1], size[2]), material);
  mesh.position.set(position[0], position[1], position[2]);
  mesh.rotation.y = rotation;
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}

function cylinder(parent, position, top, bottom, height, material, sides = 8) {
  const mesh = new THREE.Mesh(new THREE.CylinderGeometry(top, bottom, height, sides), material);
  mesh.position.set(position[0], position[1], position[2]);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}

function registerOccluders(root, occluders) {
  root.traverse((object) => {
    const material = object.material;
    if ((object.isMesh || object.isInstancedMesh) && !material?.transparent) occluders.push(object);
  });
}

function textTexture(label, accent) {
  const canvas = document.createElement('canvas');
  canvas.width = 512; canvas.height = 144;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#173d32'; ctx.fillRect(0, 0, 512, 144);
  ctx.strokeStyle = accent || '#e9d69d'; ctx.lineWidth = 8; ctx.strokeRect(8, 8, 496, 128);
  ctx.fillStyle = '#fff8df'; ctx.font = '800 34px system-ui'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(label, 256, 72, 460);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

function addSign(scene, x, y, label, materials, occluders) {
  const p = point(x, y), group = new THREE.Group();
  group.position.set(p.x, heightAt(p.x, p.z), p.z);
  cylinder(group, [0, 1, 0], .1, .13, 2, materials.wood, 6);
  box(group, [0, 1.75, .06], [2.5, .83, .16], materials.woodDark);
  const plate = new THREE.Mesh(new THREE.PlaneGeometry(2.25, .61), new THREE.MeshBasicMaterial({ map: textTexture(label, '#dfc178'), side: THREE.DoubleSide }));
  plate.position.set(0, 1.75, .15); group.add(plate);
  scene.add(group); registerOccluders(group, occluders);
}

function addTent(scene, x, y, materials, occluders) {
  const p = point(x, y), group = new THREE.Group();
  group.position.set(p.x, heightAt(p.x, p.z), p.z);
  const matShape = new THREE.Shape();
  matShape.moveTo(-2.65, 0); matShape.lineTo(0, 2.95); matShape.lineTo(2.65, 0); matShape.closePath();
  const geometry = new THREE.ShapeGeometry(matShape);
  const front = new THREE.Mesh(geometry, materials.tent); front.position.set(0, .1, 1.5); front.castShadow = true;
  const back = new THREE.Mesh(geometry, materials.tentDark); back.position.set(0, .1, -1.5); back.rotation.y = Math.PI; back.castShadow = true;
  group.add(front, back);
  const left = new THREE.Mesh(new THREE.PlaneGeometry(3.1, 2.3), materials.tent);
  left.position.set(-1.35, 1.08, 0); left.rotation.y = Math.PI / 2; left.rotation.z = .42; group.add(left);
  const right = left.clone(); right.position.x = 1.35; right.rotation.y = -Math.PI / 2; group.add(right);
  cylinder(group, [0, 1.55, 0], .04, .055, 3.1, materials.wood, 6);
  box(group, [0, .05, 0], [6.9, .12, 4.1], materials.canvasFloor);
  const doorway = new THREE.Mesh(new THREE.PlaneGeometry(1.35, 1.5), materials.tentOpening);
  doorway.position.set(0, .82, 1.56); group.add(doorway);
  const lamp = new THREE.Mesh(new THREE.SphereGeometry(.15, 10, 8), materials.lantern);
  lamp.position.set(1.85, 1.25, .15); group.add(lamp);
  scene.add(group); registerOccluders(group, occluders);
}

function addBench(scene, x, y, materials, occluders) {
  const p = point(x, y), group = new THREE.Group();
  group.position.set(p.x, heightAt(p.x, p.z), p.z);
  box(group, [0, .95, 0], [3.2, .22, 1.55], materials.woodTop);
  for (const dx of [-1.28, 1.28]) for (const dz of [-.55, .55]) box(group, [dx, .45, dz], [.18, .9, .18], materials.wood);
  const jar = new THREE.Mesh(new THREE.CylinderGeometry(.18, .2, .46, 12), materials.glass);
  jar.position.set(-.75, 1.28, .1); group.add(jar);
  const water = new THREE.Mesh(new THREE.CylinderGeometry(.15, .15, .1, 12), materials.water);
  water.position.set(-.75, 1.15, .1); group.add(water);
  const lens = new THREE.Mesh(new THREE.TorusGeometry(.28, .055, 8, 20), materials.gold);
  lens.position.set(.55, 1.2, .1); lens.rotation.x = Math.PI / 2; group.add(lens);
  const handle = cylinder(group, [.83, 1.02, .1], .05, .05, .65, materials.woodDark, 8);
  handle.rotation.z = -.65;
  scene.add(group); registerOccluders(group, occluders);
}

function addNoticeBoard(scene, x, y, materials, occluders) {
  const p = point(x, y), group = new THREE.Group();
  group.position.set(p.x, heightAt(p.x, p.z), p.z);
  for (const dx of [-.9, .9]) box(group, [dx, 1.12, 0], [.16, 2.2, .2], materials.wood);
  box(group, [0, 1.92, 0], [2.35, 1.18, .24], materials.woodDark);
  const note = new THREE.Mesh(new THREE.PlaneGeometry(1.95, .82), new THREE.MeshBasicMaterial({ map: textTexture('EXPEDITION BOARD', '#dfc178'), side: THREE.DoubleSide }));
  note.position.set(0, 1.94, .14); group.add(note);
  box(group, [0, .15, .18], [2.55, .16, .4], materials.wood);
  scene.add(group); registerOccluders(group, occluders);
}

function addFire(scene, x, y, materials, occluders) {
  const p = point(x, y), group = new THREE.Group();
  group.position.set(p.x, heightAt(p.x, p.z), p.z);
  cylinder(group, [0, .15, 0], 1.25, 1.4, .28, materials.stone, 12);
  for (let i = 0; i < 3; i += 1) {
    const log = cylinder(group, [0, .42, 0], .18, .2, 2, materials.woodDark, 7);
    log.rotation.z = Math.PI / 2 + i * .96;
  }
  const outer = new THREE.Mesh(new THREE.ConeGeometry(.68, 1.65, 7), materials.flame);
  outer.position.y = 1.32;
  const inner = new THREE.Mesh(new THREE.ConeGeometry(.36, 1.03, 7), materials.flameCore);
  inner.position.y = 1.16;
  group.add(outer, inner);
  const light = new THREE.PointLight('#ff9e52', 2.8, 12, 2);
  light.position.set(0, 1.1, 0); group.add(light);
  const smokeMat = new THREE.MeshBasicMaterial({ color: '#d7dfce', transparent: true, opacity: .12, depthWrite: false });
  const smoke = [];
  for (let i = 0; i < 4; i += 1) {
    const puff = new THREE.Mesh(new THREE.SphereGeometry(.38 + i * .06, 8, 7), smokeMat);
    puff.position.set((i % 2 ? .25 : -.2), 2.3 + i * .58, 0);
    group.add(puff); smoke.push(puff);
  }
  const sparks = [];
  const sparkMaterial = new THREE.MeshBasicMaterial({ color: '#ffc46d', transparent: true, opacity: .9, depthWrite: false });
  for (let i = 0; i < 7; i += 1) {
    const spark = new THREE.Mesh(new THREE.SphereGeometry(.035 + (i % 3) * .012, 6, 5), sparkMaterial);
    spark.userData.phase = i / 7;
    group.add(spark); sparks.push(spark);
  }
  scene.add(group); registerOccluders(group, occluders);
  return { outer, inner, light, smoke, sparks };
}

function cylinderBetween(parent, start, end, radius, material, sides = 7) {
  const from = new THREE.Vector3(...start), to = new THREE.Vector3(...end);
  const direction = to.clone().sub(from);
  const mesh = new THREE.Mesh(new THREE.CylinderGeometry(radius * .82, radius, direction.length(), sides), material);
  mesh.position.copy(from.add(to).multiplyScalar(.5));
  mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), direction.normalize());
  mesh.castShadow = true; mesh.receiveShadow = true; parent.add(mesh);
  return mesh;
}

function addCampLantern(scene, x, y, materials, occluders) {
  const p = point(x, y), group = new THREE.Group();
  group.position.set(p.x, heightAt(p.x, p.z), p.z);
  cylinder(group, [0, 1.45, 0], .095, .13, 2.9, materials.woodDark, 8);
  cylinder(group, [0, .12, 0], .28, .3, .22, materials.stone, 10);
  cylinderBetween(group, [0, 2.75, 0], [.55, 2.75, 0], .055, materials.wood, 7);
  const shade = new THREE.Mesh(new THREE.CylinderGeometry(.18, .28, .16, 8), materials.metal);
  shade.position.set(.55, 2.57, 0); group.add(shade);
  const lamp = new THREE.Mesh(new THREE.SphereGeometry(.16, 10, 8), materials.lantern);
  lamp.position.set(.55, 2.39, 0); group.add(lamp);
  const light = new THREE.PointLight('#ffc77e', 1.15, 8, 2);
  light.position.set(.55, 2.38, 0); group.add(light);
  scene.add(group); registerOccluders(group, occluders);
  return { group, light, lamp };
}

function addCampFlag(scene, x, y, materials, occluders) {
  const p = point(x, y), group = new THREE.Group();
  group.position.set(p.x, heightAt(p.x, p.z), p.z);
  cylinder(group, [0, 1.75, 0], .065, .085, 3.5, materials.woodDark, 8);
  cylinder(group, [0, .12, 0], .28, .31, .22, materials.stone, 10);
  const finial = new THREE.Mesh(new THREE.SphereGeometry(.13, 8, 6), materials.gold);
  finial.position.y = 3.58; group.add(finial);
  const geometry = new THREE.PlaneGeometry(2.15, 1.18, 12, 6);
  const position = geometry.attributes.position;
  const base = new Float32Array(position.array);
  const cloth = new THREE.Mesh(geometry, new THREE.MeshStandardMaterial({ color: '#e1bd75', roughness: .88, side: THREE.DoubleSide }));
  cloth.position.set(1.04, 2.85, .035); group.add(cloth);
  const emblem = new THREE.Mesh(new THREE.TorusGeometry(.2, .045, 6, 18), materials.gold);
  emblem.position.set(1.05, 2.86, .075); group.add(emblem);
  scene.add(group); registerOccluders(group, occluders);
  return { cloth, position, base };
}

function addCampRocks(scene, materials) {
  const placements = [
    [205, 1140, .72], [232, 1170, .52], [205, 1450, .62], [245, 1490, .86],
    [775, 1075, .7], [820, 1110, .55], [820, 1480, .76], [775, 1515, .53],
    [655, 1045, .4], [700, 1060, .48], [330, 1515, .42], [355, 1530, .36],
    [860, 1280, .55], [845, 1325, .42], [190, 1290, .48], [225, 1325, .34],
  ];
  const mesh = new THREE.InstancedMesh(new THREE.DodecahedronGeometry(.62, 0), materials.stone, placements.length);
  const dummy = new THREE.Object3D();
  placements.forEach(([x, y, scale], index) => {
    const p = point(x, y);
    dummy.position.set(p.x, heightAt(p.x, p.z) + .25 * scale, p.z);
    dummy.rotation.set(.16 + index * .07, index * 1.31, .08 * Math.sin(index));
    dummy.scale.set(1.1 * scale, .74 * scale, .92 * scale);
    dummy.updateMatrix(); mesh.setMatrixAt(index, dummy.matrix);
  });
  mesh.castShadow = true; mesh.receiveShadow = true; scene.add(mesh);
  return mesh;
}

function addCampDetails(scene, materials, occluders) {
  const lanterns = [addCampLantern(scene, 245, 1210, materials, occluders), addCampLantern(scene, 785, 1360, materials, occluders)];
  const flag = addCampFlag(scene, 790, 1080, materials, occluders);
  const rocks = addCampRocks(scene, materials);
  const fireflies = [];
  const fireflyMaterial = new THREE.MeshBasicMaterial({ color: '#f6e9a0', transparent: true, opacity: .82 });
  for (let i = 0; i < 11; i += 1) {
    const glow = new THREE.Mesh(new THREE.SphereGeometry(.035 + (i % 3) * .012, 6, 5), fireflyMaterial);
    glow.userData.phase = i * .71;
    glow.userData.radius = 2.2 + (i % 4) * .7;
    scene.add(glow); fireflies.push(glow);
  }
  return { lanterns, flag, rocks, fireflies };
}

function makeAvatar(character, materials, mentor = false) {
  const group = new THREE.Group();
  const clothes = mentor ? materials.mentorCloth : (character === 'girl' ? materials.rose : materials.teal);
  const pants = mentor ? materials.mentorPants : materials.pants;
  const torso = new THREE.Mesh(new THREE.CapsuleGeometry(.34, .56, 4, 8), clothes);
  torso.position.y = 1.12; torso.castShadow = true; group.add(torso);
  const head = new THREE.Mesh(new THREE.SphereGeometry(.28, 12, 10), materials.skin);
  head.position.set(0, 1.86, .05); head.castShadow = true; group.add(head);
  const hair = new THREE.Mesh(new THREE.SphereGeometry(.285, 10, 8, 0, Math.PI * 2, 0, Math.PI * .55), mentor ? materials.hairMentor : materials.hair);
  hair.position.set(0, 1.98, -.02); group.add(hair);
  for (const dx of [-.095, .095]) {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(.04, 8, 8), materials.eye);
    eye.position.set(dx, 1.9, .295); group.add(eye);
  }
  if (mentor) {
    cylinder(group, [0, 2.14, .02], .27, .31, .17, materials.hat, 8);
    cylinder(group, [0, 2.04, .02], .39, .39, .07, materials.hat, 10);
  } else {
    const pack = new THREE.Mesh(new THREE.BoxGeometry(.5, .55, .23), materials.pack);
    pack.position.set(0, 1.18, -.31); group.add(pack);
  }
  const arms = [], legs = [];
  for (const side of [-1, 1]) {
    const arm = new THREE.Group(); arm.position.set(side * .39, 1.4, 0);
    const sleeve = new THREE.Mesh(new THREE.CapsuleGeometry(.11, .36, 3, 6), clothes);
    sleeve.position.y = -.2; arm.add(sleeve);
    const hand = new THREE.Mesh(new THREE.SphereGeometry(.12, 8, 8), materials.skin);
    hand.position.y = -.48; arm.add(hand); group.add(arm); arms.push(arm);
    const leg = new THREE.Group(); leg.position.set(side * .17, .76, 0);
    const trouser = new THREE.Mesh(new THREE.CapsuleGeometry(.13, .38, 3, 6), pants);
    trouser.position.y = -.25; leg.add(trouser);
    const shoe = new THREE.Mesh(new THREE.BoxGeometry(.25, .13, .38), materials.shoe);
    shoe.position.set(0, -.52, .08); leg.add(shoe); group.add(leg); legs.push(leg);
  }
  group.userData = { arms, legs, torso };
  return group;
}

function addTrees(scene, materials, occluders) {
  const random = randomSource(20261231);
  const entries = EXPEDITION_TREE_LAYOUT.map(({ x, y, scale }) => {
    const p = point(x, y);
    return { x: p.x, z: p.z, scale };
  });
  const dummy = new THREE.Object3D();
  const trunks = new THREE.InstancedMesh(new THREE.CylinderGeometry(.16, .28, 3.8, 6), materials.treeTrunk, entries.length);
  const crowns = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1.5, 1), materials.treeLeaf, entries.length);
  const crownsLight = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1.05, 1), materials.treeLeafLight, entries.length);
  entries.forEach((item, index) => {
    const h = heightAt(item.x, item.z);
    dummy.position.set(item.x, h + 1.9 * item.scale, item.z);
    dummy.scale.setScalar(item.scale); dummy.rotation.y = random() * Math.PI * 2; dummy.updateMatrix();
    trunks.setMatrixAt(index, dummy.matrix);
    dummy.position.set(item.x, h + 4.05 * item.scale, item.z);
    dummy.scale.set(1.2 * item.scale, 1.12 * item.scale, 1.15 * item.scale); dummy.updateMatrix();
    crowns.setMatrixAt(index, dummy.matrix);
    dummy.position.set(item.x + .62 * item.scale, h + 4.55 * item.scale, item.z + .4 * item.scale);
    dummy.scale.setScalar(.7 * item.scale); dummy.updateMatrix();
    crownsLight.setMatrixAt(index, dummy.matrix);
  });
  [trunks, crowns, crownsLight].forEach((mesh) => {
    mesh.castShadow = true; mesh.receiveShadow = true; scene.add(mesh); occluders.push(mesh);
  });
}

function addGrass(scene, materials, count) {
  const random = randomSource(90127);
  const grassMaterial = materials.grass.clone();
  grassMaterial.onBeforeCompile = (shader) => {
    shader.uniforms.uGrassWindTime = { value: 0 };
    shader.vertexShader = shader.vertexShader.replace('#include <common>', '#include <common>\nuniform float uGrassWindTime;');
    shader.vertexShader = shader.vertexShader.replace(
      '#include <begin_vertex>',
      '#include <begin_vertex>\n#ifdef USE_INSTANCING\nfloat grassPhase = uGrassWindTime + instanceMatrix[3].x * 0.42 + instanceMatrix[3].z * 0.36;\n#else\nfloat grassPhase = uGrassWindTime;\n#endif\ntransformed.x += sin(grassPhase + position.y * 2.2) * position.y * 0.075;'
    );
    grassMaterial.userData.windUniform = shader.uniforms.uGrassWindTime;
  };
  const mesh = new THREE.InstancedMesh(new THREE.ConeGeometry(.065, .42, 3), grassMaterial, count);
  const dummy = new THREE.Object3D();
  let i = 0;
  while (i < count) {
    const x = 40 + random() * 3720, y = 50 + random() * 2500;
    if (Math.hypot(x - 520, y - 1290) < 190 || Math.abs(y - (1280 - (x - 520) * .12)) < 80) continue;
    const p = point(x, y), scale = .5 + random() * .85;
    dummy.position.set(p.x, heightAt(p.x, p.z) + .16, p.z);
    dummy.rotation.set(0, random() * Math.PI * 2, 0);
    dummy.scale.set(scale, scale, scale); dummy.updateMatrix();
    mesh.setMatrixAt(i++, dummy.matrix);
  }
  scene.add(mesh);
  return mesh;
}

function addBridge(scene, materials) {
  const p = point(2280, 900), group = new THREE.Group();
  group.position.set(p.x, heightAt(p.x, p.z) + .15, p.z);
  box(group, [0, .22, 0], [10.4, .3, 4.8], materials.woodDark);
  for (let i = -4; i <= 4; i += 1) box(group, [i * 1.1, .42, 0], [.95, .1, 4.65], materials.woodTop);
  for (const side of [-1, 1]) {
    box(group, [0, 1, side * 2.12], [10.2, .15, .16], materials.wood);
    for (let i = -4; i <= 4; i += 1) box(group, [i * 1.12, .72, side * 2.12], [.16, .85, .16], materials.wood);
  }
  scene.add(group);
}

function addRiver(scene, materials) {
  const curve = new THREE.CatmullRomCurve3([
    point(2280, 400), point(2245, 720), point(2300, 1010),
    point(2260, 1310), point(2330, 1610), point(2270, 2020), point(2350, 2320),
  ]);
  scene.add(ribbon(curve, 5.4, materials.riverBank, .13, 145));
  scene.add(ribbon(curve, 3.9, materials.river, .18, 145));
}

function addGate(scene, x, y, label, materials, occluders) {
  const p = point(x, y), group = new THREE.Group();
  group.position.set(p.x, heightAt(p.x, p.z), p.z);
  for (const dx of [-2, 2]) {
    const pillar = box(group, [dx, 1.6, 0], [.75, 3.2, .85], materials.metal);
    occluders.push(pillar);
  }
  box(group, [0, 3.15, 0], [4.6, .5, .85], materials.metal);
  const bar = box(group, [0, 1.2, 0], [3.7, .24, .3], materials.metal);
  const plate = new THREE.Mesh(new THREE.PlaneGeometry(2.8, .52), new THREE.MeshBasicMaterial({ map: textTexture(label, '#e5c875'), side: THREE.DoubleSide }));
  plate.position.set(0, 2.35, .46); group.add(plate);
  scene.add(group); occluders.push(bar, plate);
  return bar;
}

function buildMinimap(stage) {
  const boxEl = document.createElement('div');
  boxEl.className = 'sq-expedition-minimap';
  boxEl.setAttribute('aria-label', 'Peta mini ekspedisi');
  const title = document.createElement('span'); title.textContent = 'FIELD MAP';
  const canvas = document.createElement('canvas');
  canvas.width = 250; canvas.height = 165; canvas.setAttribute('aria-hidden', 'true');
  boxEl.append(title, canvas); stage.append(boxEl);
  return { element: boxEl, canvas, ctx: canvas.getContext('2d') };
}

function drawMinimap(map, state, target) {
  const ctx = map.ctx, width = map.canvas.width, height = map.canvas.height;
  ctx.clearRect(0, 0, width, height);
  ctx.fillStyle = '#0c3029'; ctx.fillRect(0, 0, width, height);
  const sx = width / MAP.width, sy = height / MAP.height;
  ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.strokeStyle = '#bfa878'; ctx.lineWidth = 7;
  const routes = [
    [[520, 1290], [850, 1270], [1090, 1160], [1470, 1120], [1800, 1080], [2050, 990], [2280, 900], [2550, 820], [2910, 770]],
    [[2050, 990], [2300, 1160], [2500, 1450], [2700, 1720], [2910, 1900]],
  ];
  for (const route of routes) {
    ctx.beginPath(); route.forEach((p, index) => index ? ctx.lineTo(p[0] * sx, p[1] * sy) : ctx.moveTo(p[0] * sx, p[1] * sy)); ctx.stroke();
  }
  for (const region of [[520,1290,'#e9c577'],[1470,1120,'#76bb75'],[2910,770,'#87d4ed'],[2910,1900,'#64c4ad']]) {
    ctx.fillStyle = region[2]; ctx.beginPath(); ctx.arc(region[0] * sx, region[1] * sy, 7, 0, Math.PI * 2); ctx.fill();
  }
  if (target) { ctx.fillStyle = '#f7d36f'; ctx.beginPath(); ctx.arc(target[0] * sx, target[1] * sy, 5, 0, Math.PI * 2); ctx.fill(); }
  ctx.fillStyle = '#fffde8'; ctx.strokeStyle = '#153c31'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(state.player.x * sx, state.player.y * sy, 5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
}

const OBJECT_TARGETS = {
  mentor: [430,1190], tool: [700,1430], fern: [1220,760], mushroom: [1630,1100], pond: [1770,1590],
  ice: [2580,760], cleanup: [2440,1730], trash: [2820,1570], seedling: [3130,2110], river: [3470,1830],
};
function nextObjective(state) {
  if (!state.questStarted) return OBJECT_TARGETS.mentor;
  if (!state.inventory.includes('Kaca pembesar')) return OBJECT_TARGETS.tool;
  for (const id of ['fern','mushroom','pond']) if (!state.discovered.includes(id)) return OBJECT_TARGETS[id];
  if (!state.matterComplete) return OBJECT_TARGETS.ice;
  if (!state.ecoEvidence?.cleanupKit) return OBJECT_TARGETS.cleanup;
  if (!state.ecoEvidence?.trashCollected) return OBJECT_TARGETS.trash;
  if (!state.ecoEvidence?.seedlingCollected) return OBJECT_TARGETS.seedling;
  return OBJECT_TARGETS.river;
}

export function createExpeditionThreeScene(stage, fallbackCanvas, character = 'boy') {
  if (!stage?.ownerDocument?.createElement || !fallbackCanvas?.ownerDocument) return null;
  const canvas = stage.ownerDocument.createElement('canvas');
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: (window.devicePixelRatio || 1) <= 1.5,
      alpha: false,
      powerPreference: 'high-performance',
    });
  } catch (error) { return null; }
  const mobile = Math.min(window.innerWidth || stage.clientWidth || 800, stage.clientWidth || 800) <= 1023.98;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, mobile ? 1.12 : 1.4));
  renderer.setSize(Math.max(1, stage.clientWidth), Math.max(1, stage.clientHeight), false);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.08;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  canvas.className = 'sq-expedition-three-canvas';
  canvas.style.cssText = 'position:absolute;inset:0;z-index:0;display:block;width:100%;height:100%;pointer-events:none;';
  canvas.setAttribute('aria-hidden', 'true');
  stage.insertBefore(canvas, fallbackCanvas);
  fallbackCanvas.classList.add('sq-expedition-fallback-canvas');
  fallbackCanvas.style.cssText += ';opacity:0;position:absolute;inset:0;z-index:1;pointer-events:auto;';

  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#a7c9d1');
  scene.fog = new THREE.FogExp2('#aec5b4', .007);
  const camera = new THREE.PerspectiveCamera(53, Math.max(1, stage.clientWidth) / Math.max(1, stage.clientHeight), .1, 500);
  scene.add(new THREE.HemisphereLight('#e6f5ee', '#526d49', 1.8));
  const sun = new THREE.DirectionalLight('#ffe2ac', 3.1);
  sun.position.set(-42, 65, 34); sun.castShadow = true;
  sun.shadow.mapSize.set(mobile ? 768 : 1280, mobile ? 768 : 1280);
  sun.shadow.camera.left = -70; sun.shadow.camera.right = 70;
  sun.shadow.camera.top = 70; sun.shadow.camera.bottom = -70;
  sun.shadow.bias = -.0003; sun.shadow.normalBias = .035;
  scene.add(sun); sun.target.position.set(65,0,-52); scene.add(sun.target);
  const sunDisc = new THREE.Mesh(new THREE.SphereGeometry(2.15, 16, 12), new THREE.MeshBasicMaterial({ color: '#ffe1a5' }));
  sunDisc.position.set(-35, 36, -76); scene.add(sunDisc);

  const m = {
    treeTrunk: mat('#755039'), treeLeaf: mat('#39764e'), treeLeafLight: mat('#699958'),
    grass: mat('#90a75e'), stone: mat('#7b8877'),
    roadBank: mat('#927b5c'), road: mat('#c6ae83'),
    riverBank: mat('#547a69'), river: mat('#58b7c7',.22,{metalness:.12}),
    wood: mat('#835f3f'), woodDark: mat('#533c2c'), woodTop: mat('#aa8051'),
    tent: mat('#dcc28e',.9,{side:THREE.DoubleSide}), tentDark: mat('#b99f70',.9,{side:THREE.DoubleSide}),
    tentOpening: mat('#2e493b'), canvas: mat('#948260'),
    glass: new THREE.MeshPhysicalMaterial({color:'#a8d8d3',roughness:.14,transmission:.45,thickness:.14}),
    water: mat('#71ccd0',.2), gold: mat('#d8b868',.34,{metalness:.38}), metal: mat('#6e817d',.42,{metalness:.46}),
    flame: new THREE.MeshStandardMaterial({color:'#ff9b4c',emissive:'#e65a19',emissiveIntensity:1.5}),
    flameCore: new THREE.MeshStandardMaterial({color:'#ffe5a0',emissive:'#ff9e2e',emissiveIntensity:2}),
    lantern: new THREE.MeshStandardMaterial({color:'#ffe5a8',emissive:'#ffb54c',emissiveIntensity:1.2}),
    teal: mat('#2d8a7f'), rose: mat('#bc7890'), pants: mat('#344b54'), hair: mat('#43372e'),
    pack: mat('#c18b4c'), shoe: mat('#453c34'), skin: mat('#e8bb94'), eye: mat('#20342e',.35),
    mentorCloth: mat('#6c895d'), mentorPants: mat('#494e44'), hairMentor: mat('#6b604c'), hat: mat('#c69d57'),
  };

  const fabricTexture = makeSurfaceTexture(stage.ownerDocument, 'fabric', '#d9c08d', '#a9895f', 3101);
  const woodTexture = makeSurfaceTexture(stage.ownerDocument, 'wood', '#9a744b', '#5e432e', 3102);
  const stoneTexture = makeSurfaceTexture(stage.ownerDocument, 'stone', '#7b8877', '#40574a', 3103);
  const trailTexture = makeSurfaceTexture(stage.ownerDocument, 'trail', '#c1a77d', '#78684e', 3104);
  [m.tent, m.tentDark].forEach((material) => { material.map = fabricTexture; material.bumpMap = fabricTexture; material.bumpScale = .018; });
  [m.wood, m.woodDark, m.woodTop].forEach((material) => { material.map = woodTexture; material.bumpMap = woodTexture; material.bumpScale = .035; });
  m.stone.map = stoneTexture; m.stone.bumpMap = stoneTexture; m.stone.bumpScale = .055;
  m.road.map = trailTexture; m.road.bumpMap = trailTexture; m.road.bumpScale = .025;
  m.roadBank.map = stoneTexture; m.roadBank.bumpMap = stoneTexture; m.roadBank.bumpScale = .04;

  const worldWidth = MAP.width * EXPEDITION_WORLD_SCALE, worldDepth = MAP.height * EXPEDITION_WORLD_SCALE;
  const geometry = new THREE.PlaneGeometry(worldWidth, worldDepth, mobile ? 88 : 122, mobile ? 60 : 84);
  geometry.rotateX(-Math.PI / 2);
  const positions = geometry.attributes.position, colors = [];
  const low = new THREE.Color('#77966b'), green = new THREE.Color('#7d9e6f'), tan = new THREE.Color('#b4a57a'), camp = new THREE.Color('#b6a17a');
  for (let i = 0; i < positions.count; i += 1) {
    const x = positions.getX(i) + worldWidth / 2;
    const z = positions.getZ(i) - worldDepth / 2;
    const y = heightAt(x,z);
    positions.setXYZ(i,x,y,z);
    const color = low.clone().lerp(green,clamp((y+.4)/1.2,0,1));
    if (Math.hypot(x-20.8,z+51.6)<14.5) color.lerp(camp,.38);
    if (Math.sin(x*.08+z*.07)>.72) color.lerp(tan,.12);
    colors.push(color.r,color.g,color.b);
  }
  geometry.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
  geometry.computeVertexNormals();
  const ground = new THREE.Mesh(geometry,new THREE.MeshStandardMaterial({vertexColors:true,roughness:1}));
  ground.receiveShadow=true;scene.add(ground);

  const center=point(520,1290);
  const pad=new THREE.Mesh(new THREE.CylinderGeometry(17.3,17.7,.25,56),mat('#b5a17a',.98));
  pad.position.set(center.x,heightAt(center.x,center.z)+.02,center.z);pad.receiveShadow=true;scene.add(pad);
  const ring=new THREE.Mesh(new THREE.TorusGeometry(17.1,.13,8,64),m.gold);
  ring.rotation.x=Math.PI/2;ring.position.set(center.x,heightAt(center.x,center.z)+.18,center.z);scene.add(ring);

  const route=new THREE.CatmullRomCurve3([[520,1290],[850,1270],[1090,1160],[1280,1100],[1470,1120],[1780,1080],[2050,990],[2280,900],[2550,820],[2910,770]].map((p)=>point(p[0],p[1])));
  scene.add(ribbon(route,5.5,m.roadBank,.12,220));
  scene.add(ribbon(route,3.8,m.road,.18,220));
  const ecoRoute=new THREE.CatmullRomCurve3([[2050,990],[2300,1160],[2500,1450],[2700,1720],[2910,1900]].map((p)=>point(p[0],p[1])));
  scene.add(ribbon(ecoRoute,5.2,m.roadBank,.12,140));
  scene.add(ribbon(ecoRoute,3.6,m.road,.18,140));

  const riverCurve=new THREE.CatmullRomCurve3([[2280,400],[2245,720],[2300,1010],[2260,1310],[2330,1610],[2270,2020],[2350,2320]].map((p)=>point(p[0],p[1])));
  scene.add(ribbon(riverCurve,5.4,m.riverBank,.13,145));
  scene.add(ribbon(riverCurve,3.9,m.river,.18,145));
  const bridgePoint=point(2280,900),bridge=new THREE.Group();
  bridge.position.set(bridgePoint.x,heightAt(bridgePoint.x,bridgePoint.z)+.15,bridgePoint.z);
  box(bridge,[0,.22,0],[10.4,.3,4.8],m.woodDark);
  for(let i=-4;i<=4;i+=1)box(bridge,[i*1.1,.42,0],[.95,.1,4.65],m.woodTop);
  for(const side of [-1,1]){
    box(bridge,[0,1,side*2.12],[10.2,.15,.16],m.wood);
    for(let i=-4;i<=4;i+=1)box(bridge,[i*1.12,.72,side*2.12],[.16,.85,.16],m.wood);
  }
  scene.add(bridge);

  const occluders=[ground];
  addTrees(scene,m,occluders);
  const grass = addGrass(scene,m,mobile?420:780);
  const campDetails = addCampDetails(scene,m,occluders);
  const sign= (x,y,label)=>addSign(scene,x,y,label,m,occluders);
  sign(890,1215,'LIVING KINGDOM');sign(2320,760,'MATTER LAB');sign(2630,1690,'ECO ADVENTURE');
  addTent(scene,360,1065,m,occluders);
  const mentor=makeAvatar('boy',m,true),mentorP=point(430,1190);
  mentor.position.set(mentorP.x,heightAt(mentorP.x,mentorP.z),mentorP.z);mentor.rotation.y=-.35;scene.add(mentor);
  const player=makeAvatar(character,m,false);scene.add(player);
  const shadow=new THREE.Mesh(new THREE.CircleGeometry(.72,20),new THREE.MeshBasicMaterial({color:'#12392c',transparent:true,opacity:.2,depthWrite:false}));
  shadow.rotation.x=-Math.PI/2;shadow.position.y=.08;player.add(shadow);
  addNoticeBoard(scene,650,1240,m,occluders);addBench(scene,700,1430,m,occluders);
  const fire=addFire(scene,545,1450,m,occluders);
  const crateP=point(295,1320);const crateOne=box(scene,[crateP.x,heightAt(crateP.x,crateP.z)+.44,crateP.z],[1.3,.9,1.1],m.woodTop);
  const crates=point(320,1320);const crateTwo=box(scene,[crates.x,heightAt(crates.x,crates.z)+.38,crates.z],[.95,.74,.88],m.woodDark);
  occluders.push(crateOne,crateTwo);
  const bars=[addGate(scene,2220,900,'MATTER LAB',m,occluders),addGate(scene,2800,1250,'ECO ADVENTURE',m,occluders)];

  const beacon=new THREE.Group();
  const beam=new THREE.Mesh(new THREE.CylinderGeometry(.1,.5,3.3,12,1,true),new THREE.MeshBasicMaterial({color:'#f4ce6a',transparent:true,opacity:.27,side:THREE.DoubleSide,depthWrite:false}));
  beam.position.y=1.78;
  const halo=new THREE.Mesh(new THREE.TorusGeometry(.76,.1,8,28),m.gold);halo.rotation.x=Math.PI/2;halo.position.y=.22;
  const core=new THREE.Mesh(new THREE.OctahedronGeometry(.34,0),new THREE.MeshStandardMaterial({color:'#ffe3a1',emissive:'#ffbd45',emissiveIntensity:1.55}));
  core.position.y=3.45;beacon.add(beam,halo,core);scene.add(beacon);

  const minimap=buildMinimap(stage),look=new THREE.Vector3(),desired=new THREE.Vector3(),direction=new THREE.Vector3();
  const raycaster=new THREE.Raycaster();
  let cameraReady=false,disposed=false;
  let quality = mobile ? 'low' : 'high';
  const loading = stage.ownerDocument.createElement('div');
  loading.className = 'sq-expedition-loading';
  loading.setAttribute('role', 'status');
  loading.innerHTML = '<span class="sq-expedition-loading-kicker">SCIQUEST7 · BASE CAMP</span><b data-expedition-loading-label>MEMUAT MODEL PENJELAJAH</b><span class="sq-expedition-loading-track"><i data-expedition-loading-progress></i></span>';
  stage.append(loading);
  let loadingTimer = 0;
  const setLoading = (percent, label) => {
    const bar = loading.querySelector('[data-expedition-loading-progress]');
    const text = loading.querySelector('[data-expedition-loading-label]');
    if (bar) bar.style.width = String(clamp(percent, 0, 100)) + '%';
    if (text) text.textContent = label;
  };
  const finishLoading = (success) => {
    if (loadingTimer) window.clearTimeout(loadingTimer);
    setLoading(100, success ? 'PENJELAJAH SIAP' : 'MODE CADANGAN AKTIF');
    loading.classList.add('is-finishing');
    loadingTimer = window.setTimeout(() => loading.remove(), success ? 420 : 1100);
  };
  const avatarRigs = { player: null, mentor: null };
  const avatarLoader = new GLTFLoader();
  const createAvatarRig = (template, clips, fallback, mentorAvatar, avatarCharacter) => {
    const model = template.clone(true);
    model.name = mentorAvatar ? 'MentorRaka_GLTF' : 'ExplorerPlayer_GLTF';
    model.scale.setScalar(.96);
    model.traverse((object) => {
      if (!object.isMesh) return;
      object.castShadow = true; object.receiveShadow = true;
      const materials = Array.isArray(object.material) ? object.material : [object.material];
      const cloned = materials.map((source) => {
        const next = source.clone();
        if (next.color && next.name === 'Clothes') next.color.set(mentorAvatar ? '#6c895d' : avatarCharacter === 'girl' ? '#bc7890' : '#2d8a7f');
        if (next.color && next.name === 'Pants' && mentorAvatar) next.color.set('#494e44');
        if (next.color && next.name === 'Hair' && mentorAvatar) next.color.set('#6b604c');
        return next;
      });
      object.material = Array.isArray(object.material) ? cloned : cloned[0];
    });
    const hat = model.getObjectByName('MentorHat'); if (hat) hat.visible = mentorAvatar;
    const scarf = model.getObjectByName('MentorScarf'); if (scarf) scarf.visible = mentorAvatar;
    const backpack = model.getObjectByName('Backpack'); if (backpack) backpack.visible = !mentorAvatar;
    const shadow = new THREE.Mesh(new THREE.CircleGeometry(.72, 20), new THREE.MeshBasicMaterial({ color: '#12392c', transparent: true, opacity: .19, depthWrite: false }));
    shadow.rotation.x = -Math.PI / 2; shadow.position.y = .035; model.add(shadow);
    scene.add(model); fallback.visible = false;
    const mixer = new THREE.AnimationMixer(model);
    const actions = Object.fromEntries(clips.map((clip) => {
      const action = mixer.clipAction(clip);
      action.setLoop(clip.name === 'Interact' ? THREE.LoopOnce : THREE.LoopRepeat, clip.name === 'Interact' ? 1 : Infinity);
      if (clip.name === 'Interact') action.clampWhenFinished = true;
      return [clip.name, action];
    }));
    const rig = { model, mixer, actions, current: '' };
    const idle = actions.Idle || Object.values(actions)[0];
    idle?.play(); rig.current = idle ? 'Idle' : '';
    return rig;
  };
  const setRigAction = (rig, name) => {
    if (!rig) return;
    const next = rig.actions[name] || rig.actions.Idle;
    if (!next || rig.current === (next.getClip()?.name || name)) return;
    Object.values(rig.actions).forEach((action) => { if (action !== next && action.isRunning()) action.fadeOut(.14); });
    next.reset().fadeIn(.14).play();
    rig.current = next.getClip()?.name || name;
  };
  fetch(EXPEDITION_AVATAR_MODEL_URL, { cache: 'force-cache' }).then((response) => {
    if (!response.ok) throw new Error('Avatar model request failed (' + response.status + ')');
    setLoading(34, 'MENGUNDUH MODEL 3D');
    return response.text();
  }).then((encoded) => {
    if (disposed) return null;
    setLoading(72, 'MENYIAPKAN ANIMASI');
    if (typeof DecompressionStream !== 'function') throw new Error('Browser gzip decompression is unavailable');
    const binary = atob(encoded.replace(/\s/g, ''));
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i += 1) bytes[i] = binary.charCodeAt(i);
    const compressed = new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'));
    return new Response(compressed).arrayBuffer();
  }).then((buffer) => {
    if (!buffer) return null;
    return new Promise((resolve, reject) => avatarLoader.parse(buffer, '', resolve, reject));
  }).then((gltf) => {
    if (!gltf) return;
    if (disposed) {
      gltf.scene.traverse((object) => { object.geometry?.dispose?.(); if (object.material) (Array.isArray(object.material) ? object.material : [object.material]).forEach((material) => material.dispose()); });
      return;
    }
    avatarRigs.player = createAvatarRig(gltf.scene, gltf.animations, player, false, character);
    avatarRigs.mentor = createAvatarRig(gltf.scene, gltf.animations, mentor, true, 'boy');
    finishLoading(true);
  }).catch((error) => {
    console.warn('[SciQuest7 Expedition] Original CC0 explorer model unavailable; procedural avatar fallback remains active.', error);
    if (!disposed) finishLoading(false);
  });

  function resize(){
    if(disposed)return;
    const width=Math.max(1,stage.clientWidth||fallbackCanvas.clientWidth||1);
    const height=Math.max(1,stage.clientHeight||fallbackCanvas.clientHeight||1);
    renderer.setSize(width,height,false);camera.aspect=width/height;camera.updateProjectionMatrix();
  }
  function update(snapshot,cameraYaw,dt,time){
    if(disposed||!snapshot?.player)return;
    const p=expeditionMapToWorld(snapshot.player.x,snapshot.player.y),groundY=heightAt(p.x,p.z),now=Number(time||0)/1000;
    const moving=snapshot.player.pose==='walking'&&!snapshot.paused&&!snapshot.panel;
    const bob=moving?Math.abs(Math.sin(now*10))*.075:Math.sin(now*1.8)*.024;
    player.position.set(p.x,groundY+bob,p.z);player.rotation.y=yawFor(snapshot.player.direction);
    player.userData.legs[0].rotation.x=moving?Math.sin(now*10)*.46:0;
    player.userData.legs[1].rotation.x=moving?-Math.sin(now*10)*.46:0;
    player.userData.arms[0].rotation.x=moving?-Math.sin(now*10)*.35:0;
    player.userData.arms[1].rotation.x=moving?Math.sin(now*10)*.35:0;
    if(snapshot.player.pose==='interacting')player.userData.arms[1].rotation.x=-1.15;
    if(snapshot.player.pose==='celebrating'){player.position.y+=Math.abs(Math.sin(now*8))*.4;player.userData.arms[0].rotation.z=-.9;player.userData.arms[1].rotation.z=.9;}
    else{player.userData.arms[0].rotation.z=0;player.userData.arms[1].rotation.z=0;}
    mentor.position.y=heightAt(mentorP.x,mentorP.z)+Math.sin(now*1.7)*.024;

    const playerRig = avatarRigs.player, mentorRig = avatarRigs.mentor;
    if (playerRig) {
      playerRig.model.position.set(p.x, groundY + bob, p.z);
      playerRig.model.rotation.y = yawFor(snapshot.player.direction);
      setRigAction(playerRig, moving ? 'Walk' : snapshot.player.pose === 'interacting' && !snapshot.paused ? 'Interact' : 'Idle');
      playerRig.mixer.update(Math.max(0, Number(dt) || 0));
    }
    if (mentorRig) {
      mentorRig.model.position.set(mentorP.x, heightAt(mentorP.x,mentorP.z) + Math.sin(now*1.7)*.024, mentorP.z);
      mentorRig.model.rotation.y = -.35;
      setRigAction(mentorRig, 'Idle');
      mentorRig.mixer.update(Math.max(0, Number(dt) || 0));
    }

    if (grass.material.userData.windUniform) grass.material.userData.windUniform.value = now;
    const flagPosition = campDetails.flag.position;
    for (let i = 0; i < flagPosition.count; i += 1) {
      const x = campDetails.flag.base[i * 3];
      const y = campDetails.flag.base[i * 3 + 1];
      flagPosition.setZ(i, campDetails.flag.base[i * 3 + 2] + Math.sin(now * 2.1 + x * 2.4 - y * .7) * Math.max(0, x) * .12);
    }
    flagPosition.needsUpdate = true;
    campDetails.fireflies.forEach((glow, index) => {
      const phase = now * .72 + glow.userData.phase;
      glow.position.set(20.8 + Math.cos(phase) * glow.userData.radius + index * .035, 1.15 + Math.sin(phase * 1.7) * .45, -51.6 + Math.sin(phase) * glow.userData.radius * .68);
      glow.visible = !snapshot.paused && !snapshot.panel;
    });
    campDetails.lanterns.forEach((lantern, index) => {
      lantern.light.intensity = (quality === 'high' ? 1.15 : .65) + Math.sin(now * 2.1 + index) * .08;
    });

    const yaw=Number.isFinite(Number(cameraYaw))?Number(cameraYaw):Math.PI;
    look.set(p.x,groundY+1.45,p.z);
    desired.set(p.x-Math.sin(yaw)*6.8,groundY+3.55,p.z-Math.cos(yaw)*6.8);
    direction.copy(desired).sub(look);
    const distance=direction.length();direction.normalize();
    raycaster.set(look,direction);raycaster.far=distance;
    const hit=raycaster.intersectObjects(occluders,false).find((entry)=>entry.distance>.35);
    if(hit)desired.copy(look).addScaledVector(direction,Math.max(2,hit.distance-.65));
    if(!cameraReady){camera.position.copy(desired);cameraReady=true;}
    else camera.position.lerp(desired,1-Math.exp(-Math.max(dt||.016,.001)*6.5));
    camera.lookAt(p.x+Math.sin(yaw)*.35,groundY+1.3,p.z+Math.cos(yaw)*.35);

    const goal=nextObjective(snapshot),goalP=expeditionMapToWorld(goal[0],goal[1]);
    beacon.position.set(goalP.x,heightAt(goalP.x,goalP.z),goalP.z);beacon.visible=!snapshot.paused&&!snapshot.panel;
    core.rotation.y=now*1.35;halo.rotation.z=now*.55;beam.material.opacity=.22+Math.sin(now*2.8)*.08;
    fire.outer.scale.set(1+Math.sin(now*11)*.08,1+Math.sin(now*14)*.12,1);
    fire.inner.scale.y=1+Math.sin(now*16)*.15;fire.light.intensity=2.7+Math.sin(now*9)*.4;
    fire.smoke.forEach((puff,i)=>{const phase=(now*.22+i*.19)%1;puff.position.y=2+phase*3.2;puff.position.x=Math.sin(now*.7+i)*(.25+phase*.5);puff.scale.setScalar(.65+phase*.7);puff.visible=!snapshot.paused;});
    fire.sparks.forEach((spark,i)=>{const phase=(now*.42+spark.userData.phase)%1;spark.position.set(Math.sin(now*2.2+i)*(.22+phase*.44),.75+phase*2.1,Math.cos(now*1.8+i)*(.18+phase*.35));spark.visible=!snapshot.paused&&!snapshot.panel;spark.scale.setScalar(.72+Math.sin(now*9+i)*.22);});
    bars[0].visible=!(snapshot.unlocked||[]).includes('matter');bars[1].visible=!(snapshot.unlocked||[]).includes('eco');
    drawMinimap(minimap,snapshot,goal);
    renderer.render(scene,camera);
  }
  function setQuality(next) {
    quality = next === 'high' ? 'high' : 'low';
    const ratioCap = quality === 'high' ? (mobile ? 1.25 : 1.5) : 1;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, ratioCap));
    renderer.shadowMap.enabled = quality === 'high';
    sun.castShadow = quality === 'high';
    const shadowSize = quality === 'high' ? (mobile ? 768 : 1280) : 512;
    sun.shadow.mapSize.set(shadowSize, shadowSize);
    sun.shadow.needsUpdate = true;
    renderer.setSize(Math.max(1, stage.clientWidth), Math.max(1, stage.clientHeight), false);
    return quality;
  }
  function dispose(){
    if(disposed)return;disposed=true;
    if (loadingTimer) window.clearTimeout(loadingTimer);
    loading.remove();
    scene.traverse((object)=>{
      if(object.geometry)object.geometry.dispose();
      if(object.material){const list=Array.isArray(object.material)?object.material:[object.material];list.forEach((material)=>{Object.values(material).forEach((value)=>{if(value?.isTexture)value.dispose();});material.dispose();});}
    });
    renderer.dispose();renderer.forceContextLoss?.();canvas.remove();minimap.element.remove();
    fallbackCanvas.classList.remove('sq-expedition-fallback-canvas');
    fallbackCanvas.style.opacity='';fallbackCanvas.style.position='';fallbackCanvas.style.inset='';fallbackCanvas.style.zIndex='';
  }
  setQuality(quality);
  resize();
  return {update,resize,dispose,setQuality,getQuality:()=>quality,renderer,scene,camera};
}
