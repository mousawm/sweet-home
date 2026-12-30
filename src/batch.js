// Lighter 3D drawing: a house is hundreds of small boxes (walls, furniture), each drawn on its own although most never move.
// `batch` joins the still ones of a floor into a few big shapes for drawing. The pieces themselves stay where they were, on a
// layer the camera doesn't draw: taps still find them, and `unbatch` puts them back (Move furniture drags them).
// The colors go into the joined shape, so pieces of different colors are drawn together and look exactly as before.
// Used by scene.js (`T`: three.js).
const HIDDEN = 1; // the layer of the pieces drawn by a joined shape

// everything the scene moves, fades or lights by itself: the 3D objects and materials kept in its lists (`src`: arrays and
// plain objects of any depth)
export function movingParts(src) {
  const objs = new Set(), mats = new Set(), seen = new Set();
  const walk = (v, depth) => {
    if (!v || typeof v !== 'object' || depth > 7 || seen.has(v)) return; seen.add(v);
    if (v.isObject3D) { v.traverse(o => objs.add(o)); return; }
    if (v.isMaterial) { mats.add(v); return; }
    if (Array.isArray(v) || v instanceof Set) { for (const x of v) walk(x, depth + 1); return; }
    const p = Object.getPrototypeOf(v); if (p === Object.prototype || p === null) for (const k in v) walk(v[k], depth + 1);
  };
  walk(src, 0); return { objs, mats };
}

// can this piece be drawn as a part of a joined shape: solid, plain, and never changed by the scene
const still = (m, mv) => {
  const a = m.material, g = m.geometry;
  return m.isMesh && !m.isInstancedMesh && !m.isSkinnedMesh && m.visible && !m.children.length && !m.renderOrder && !mv.objs.has(m)
    && a?.isMeshStandardMaterial && !a.isMeshPhysicalMaterial && !mv.mats.has(a) && !a.transparent && !a.vertexColors && !a.stencilWrite && !a.polygonOffset
    && !a.normalMap && !a.roughnessMap && !a.metalnessMap && !a.emissiveMap && !a.bumpMap && !a.aoMap
    && g?.attributes?.position?.isBufferAttribute && g.attributes.normal && (!a.map || g.attributes.uv) && !Object.keys(g.morphAttributes || {}).length;
};
// pieces with the same key can be one shape: all that differs is their color
const keyOf = m => { const a = m.material; return [a.roughness, a.metalness, a.emissive.getHex(), a.emissiveIntensity, a.map?.uuid || '', a.side, a.alphaTest, a.flatShading, a.fog, m.castShadow, m.receiveShadow].join('|'); };

function join(T, list) {
  let nv = 0, ni = 0;
  for (const m of list) { const g = m.geometry; nv += g.attributes.position.count; ni += g.index ? g.index.count : g.attributes.position.count; }
  const pos = new Float32Array(nv * 3), nor = new Float32Array(nv * 3), col = new Float32Array(nv * 3), map = list[0].material.map, uv = map ? new Float32Array(nv * 2) : null, idx = new Uint32Array(ni);
  let v = 0, i = 0; const p = new T.Vector3();
  for (const m of list) {
    m.updateMatrix(); const g = m.geometry, A = g.attributes, n = A.position.count, c = m.material.color, e = m.matrix.elements, s = m.scale;
    const unit = s.x === 1 && s.y === 1 && s.z === 1;
    for (let k = 0; k < n; k++) {
      p.fromBufferAttribute(A.position, k).applyMatrix4(m.matrix).toArray(pos, (v + k) * 3);
      // a normal turns with the piece; a stretched piece's is divided by the stretch
      let x = A.normal.getX(k), y = A.normal.getY(k), z = A.normal.getZ(k); if (!unit) { x /= s.x * s.x; y /= s.y * s.y; z /= s.z * s.z; }
      p.set(e[0] * x + e[4] * y + e[8] * z, e[1] * x + e[5] * y + e[9] * z, e[2] * x + e[6] * y + e[10] * z).normalize().toArray(nor, (v + k) * 3);
      c.toArray(col, (v + k) * 3);
      if (uv) { uv[(v + k) * 2] = A.uv.getX(k); uv[(v + k) * 2 + 1] = A.uv.getY(k); }
    }
    if (g.index) for (let k = 0; k < g.index.count; k++) idx[i++] = g.index.getX(k) + v; else for (let k = 0; k < n; k++) idx[i++] = v + k;
    v += n;
  }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(pos, 3)); g.setAttribute('normal', new T.BufferAttribute(nor, 3)); g.setAttribute('color', new T.BufferAttribute(col, 3));
  if (uv) g.setAttribute('uv', new T.BufferAttribute(uv, 2));
  g.setIndex(new T.BufferAttribute(idx, 1));
  const mat = list[0].material.clone(); mat.color.setRGB(1, 1, 1); mat.vertexColors = true;
  const o = new T.Mesh(g, mat); o.castShadow = list[0].castShadow; o.receiveShadow = list[0].receiveShadow; o.userData.batch = list.length; o.matrixAutoUpdate = false;
  return o;
}

// join the still pieces of each floor (`groups`); returns what `unbatch` needs to undo it
export function batch(T, groups, moving) {
  const out = [], mv = movingParts(moving);
  for (const grp of groups) {
    const by = new Map();
    for (const m of grp.children) if (still(m, mv) && m.scale.x > 0 && m.scale.y > 0 && m.scale.z > 0) { const k = keyOf(m); (by.get(k) || by.set(k, []).get(k)).push(m); }
    for (const list of by.values()) {
      if (list.length < 2) continue;
      const o = join(T, list); grp.add(o); out.push({ o, list });
      for (const m of list) { m.layers.set(HIDDEN); m.updateMatrix(); m.matrixAutoUpdate = false; }
    }
  }
  return out;
}
export function unbatch(done) {
  for (const { o, list } of done) { o.parent?.remove(o); o.geometry.dispose(); o.material.dispose(); for (const m of list) { m.layers.set(0); m.matrixAutoUpdate = true; } }
}
// a ray that finds the joined pieces too
export const seeAll = ray => { ray.layers.enable(HIDDEN); return ray; };

// the glows of what is off (lamps, strips, spots, rings: fully clear) are left out of the drawing until they light up
export function glowList(scene, pick) {
  const no = new Set(pick), out = [];
  scene.traverse(o => { if ((o.isMesh || o.isPoints || o.isLine) && !Array.isArray(o.material) && o.material?.transparent && !o.material.depthWrite && !o.material.isShaderMaterial && !no.has(o)) out.push(o); });
  return out;
}
export const skipClear = list => { for (const o of list) o.layers.mask = o.material.opacity > 0.002 ? 1 : 0; };
