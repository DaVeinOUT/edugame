import * as T from '../vendor/three/three.module.js';
import { loadModel, disposeScene } from './kaya-3d.js';
import { createKayaAnimator } from './kaya-animation.js';

const { sin, cos, PI } = Math;
const smooth = (a, b, x) => T.MathUtils.smoothstep(x, a, b);
const pulse = (t, start, length) =>
  t < start || t > start + length ? 0 : sin((PI * (t - start)) / length) ** 2;

// Two extra, relative pose targets on the fur mesh, in bind coordinates.
// The inner edge stays attached. The tip rotates out and a little backwards.
function ears(body) {
  const g = body.geometry,
    p = g.attributes.position;
  g.morphTargetsRelative = true;
  g.morphAttributes.position = [-1, 1].map((side) => {
    const v = new Float32Array(p.count * 3);
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i) * side,
        y = p.getY(i),
        z = p.getZ(i);
      const w = smooth(0.163, 0.237, x) * smooth(0.195, 0.35, y) * smooth(-0.06, 0.12, z);
      const a = 0.42 * w;
      v[3 * i] = side * ((cos(a) - 1) * (x - 0.21) + sin(a) * (y - 0.256));
      v[3 * i + 1] = -sin(a) * (x - 0.21) + (cos(a) - 1) * (y - 0.256);
      v[3 * i + 2] = -0.046 * w;
    }
    return new T.BufferAttribute(v, 3);
  });
  body.updateMorphTargets();
}

export async function createDenView(host, signal, fail) {
  const model = await loadModel(signal);
  if (signal.aborted) {
    disposeScene(model.scene);
    throw new DOMException('Navigation', 'AbortError');
  }
  const scene = new T.Scene(),
    pivot = new T.Group();
  scene.add(pivot);
  pivot.add(model.scene);
  let renderer,
    canvas,
    animator,
    disposed = false;
  function lost(e) {
    e.preventDefault();
    fail();
  }
  function destroy() {
    if (disposed) return;
    disposed = true;
    canvas?.removeEventListener('webglcontextlost', lost);
    animator?.destroy();
    disposeScene(scene);
    renderer?.dispose();
    if (renderer && !renderer.getContext().isContextLost()) renderer.forceContextLoss();
    canvas?.remove();
  }
  try {
    const joints = {},
      lids = [];
    let skin;
    model.scene.traverse((m) => {
      if (m.isBone) joints[m.name] = m;
      if (m.morphTargetDictionary?.Blink !== undefined) lids.push(m);
      if (m.name === 'Kayabody' || m.name === 'Kaya_body') skin = m;
    });
    const { head, spine, jaw, tail0, tail1, tail2, tail3 } = joints;
    if (!skin || !head || !spine || !jaw || !tail3 || lids.length !== 2) throw Error('Squelette inattendu');
    // Clear the painted eyelash ridge on the right eyelid. All three shapes
    // use the same local offset, preserving the folded pose when open.
    for (const lid of lids) {
      const p = lid.geometry.attributes.position;
      for (let i = 0; i < p.count; i++) {
        const x = p.getX(i);
        p.setZ(i, p.getZ(i) + (x < 0 ? 0.016 : 0.006));
      }
    }
    const original = lids.map((l) => [...l.morphTargetInfluences]);
    ears(skin);
    animator = createKayaAnimator(model.scene, model.animations);
    renderer = new T.WebGLRenderer({ alpha: true, antialias: true, powerPreference: 'low-power' });
    canvas = renderer.domElement;
    canvas.setAttribute('aria-hidden', 'true');
    canvas.dataset.kayaCanvas = '';
    canvas.addEventListener('webglcontextlost', lost);
    renderer.toneMapping = T.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.16;
    renderer.setClearColor(0, 0);
    const camera = new T.PerspectiveCamera(31, 1, 0.05, 12);
    camera.position.set(0, 0.15, 2.46);
    camera.lookAt(0, 0.035, 0);
    scene.add(new T.HemisphereLight(0xfff5e6, 0xffc595, 1.65));
    const key = new T.DirectionalLight(0xffefd8, 2.45);
    key.position.set(3, 5, 4);
    const rim = new T.DirectionalLight(0xffdc98, 3.8);
    rim.position.set(3, 3, -4);
    const fill = new T.DirectionalLight(0xfffaff, 1.05);
    fill.position.set(-4, 1, 3);
    scene.add(key, rim, fill);
    function resize() {
      const dim = Math.round(Math.max(32, Math.min(860, host.clientWidth * Math.min(devicePixelRatio, 2))));
      renderer.setSize(dim, dim, false);
    }
    resize();
    host.append(canvas);
    const jawAtRest = jaw.quaternion.clone();
    const base = Object.values(joints).map((j) => [j, j.quaternion.clone(), j.scale.clone()]);
    const axis = new T.Vector3(),
      rot = new T.Quaternion(),
      parent = new T.Quaternion();
    function rotate(j, x, y, z, angle) {
      j.parent.getWorldQuaternion(parent).invert();
      axis.set(x, y, z).applyQuaternion(parent);
      j.quaternion.premultiply(rot.setFromAxisAngle(axis, angle));
    }
    let yaw = 0,
      pitch = 0,
      turn = -0.32,
      pet = 0,
      elapsed = 0;
    function paint(s, dt) {
      const on = !s.still,
        t = s.still ? 0 : s.time;
      const damp = (a, b, rate = 6) => (on ? T.MathUtils.damp(a, b, rate, dt) : b);
      // Undo additive offsets before the animation mixer reuses cached tracks.
      for (const [j, q, v] of base) {
        j.quaternion.copy(q);
        j.scale.copy(v);
      }
      lids.forEach((lid, i) => lid.morphTargetInfluences.splice(0, 2, ...original[i]));
      elapsed += on ? dt : 0;
      const clip = animator.update({ state: s.clip }, elapsed, on);
      for (const [j, q, v] of base) {
        q.copy(j.quaternion);
        v.copy(j.scale);
      }
      lids.forEach((lid, i) => original[i].splice(0, 2, ...lid.morphTargetInfluences));
      turn = damp(turn, s.side ? -0.96 : s.quiz ? 0 : -0.34, 4);
      camera.position.z = 2.46 + Math.max(0, -turn - 0.34) * 0.6;
      pivot.rotation.y = turn;
      pivot.position.x = (0.108 + 0.09 * Math.max(0, -turn - 0.34)) * sin(turn);
      pet = damp(pet, s.pet ? 1 : 0, 5);
      const breath = on ? (s.breathing ? 2.45 * sin(t * 1.85) : sin(t * 2.35) + 0.14 * sin(t * 4.7)) : 0;
      spine.scale.x *= 1 + 0.017 * breath;
      spine.scale.z *= 1 + 0.012 * breath;
      const neutral = s.quiz || s.rest;
      const gaze = neutral ? 0 : s.gazeX;
      yaw = damp(yaw, neutral ? 0 : gaze * 0.49 + (s.side ? 0 : -turn * 0.89), 7);
      pitch = damp(pitch, neutral ? 0 : s.gazeY * 0.29, 7);
      rotate(head, 0, 1, 0, yaw);
      rotate(head, 1, 0, 0, pitch - 0.15 * pet + 0.018 * breath);
      rotate(head, 0, 0, 1, pet * (0.22 + 0.055 * sin(t * 5)) + (neutral ? 0 : -0.085 * gaze));
      if (on && s.mouth !== undefined) {
        jaw.quaternion.copy(jawAtRest);
        jaw.rotateX(-0.22 * s.mouth);
      }
      const blink = on
        ? Math.max(pulse(t % 7.7, 2.4, 0.31), pulse(t % 7.7, 2.84, 0.22), pulse(t % 7.7, 6, 0.26))
        : 0;
      for (const lid of lids) {
        const weights = lid.morphTargetInfluences;
        const b = Math.max(blink, pet, s.rest ? 1 : 0, weights[0] * 0.5 + weights[1]);
        weights[0] = 2 * Math.min(b, 1 - b);
        weights[1] = Math.max(0, 2 * b - 1);
      }
      const twitch = on && !neutral ? t % 5.8 : -1;
      skin.morphTargetInfluences[0] = Math.max(0.66 * pet, 0.87 * pulse(twitch, 0.8, 0.42), s.ear ? 1 : 0);
      skin.morphTargetInfluences[1] = Math.max(0.66 * pet, 0.8 * pulse(twitch, 1.13, 0.37), s.ear ? 0.52 : 0);
      if (on && !neutral) {
        const wave = sin(t * (s.play ? 4 : 1.55));
        [tail0, tail1, tail2, tail3].forEach((bone, i) => {
          rotate(
            bone,
            0,
            0,
            1,
            (i === 0 ? -0.44 : -0.065) + (0.15 + 0.04 * i) * sin(t * (s.play ? 4 : 1.55) - i * 0.63),
          );
        });
        rotate(head, 0, 0, 1, 0.018 * wave);
      }
      renderer.render(scene, camera);
      canvas.dataset.clip = clip;
      canvas.dataset.triangles = renderer.info.render.triangles;
      canvas.dataset.pose = [
        head.quaternion.y,
        skin.morphTargetInfluences[0],
        lids[0].morphTargetInfluences[1],
        turn,
      ]
        .map((v) => v.toFixed(3))
        .join(' ');
    }
    return { paint, resize, destroy };
  } catch (e) {
    destroy();
    throw e;
  }
}
