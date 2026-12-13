import { audioContext } from './sfx.js';

// Short, nonverbal vocal gestures. A soft noisy onset, a voiced nasal
// resonance and a falling breath. No speech engine or microphone.
function callBuffer(context, kind) {
  const length = { hello: 0.52, purr: 2.45, curious: 0.44, sigh: 1.04, joy: 0.76, ear: 0.39 }[kind];
  const rate = context.sampleRate;
  const buffer = context.createBuffer(1, Math.floor(rate * length), rate);
  const out = buffer.getChannelData(0);
  const tau = 2 * Math.PI;
  let low = 0,
    mid = 0,
    phase = 0,
    flutter = 0,
    chest = 0;
  const bell = (u, start, width) => Math.exp(-((u - start) ** 2) / (width * width));
  for (let i = 0; i < out.length; i++) {
    const t = i / rate,
      u = t / length;
    const noise = 2 * Math.random() - 1;
    low += 0.032 * (noise - low);
    mid += 0.18 * (noise - mid);
    chest += 0.017 * (low - chest);
    const air = mid - low;
    let v;
    if (kind === 'purr') {
      const cycle = tau * (0.79 * t + 0.032 * Math.sin(tau * t));
      flutter += (tau * (24 + 1.9 * Math.sin(cycle) + 0.55 * Math.sin(tau * 5 * t) + 3 * chest)) / rate;
      const pulse = 0.5 + 0.5 * Math.sin(flutter + 0.55 * Math.sin(flutter));
      const rumble =
        0.052 * Math.sin(3 * flutter) + 0.058 * Math.sin(4 * flutter + 0.3) + 0.023 * Math.sin(6 * flutter);
      v =
        (0.43 + 0.57 * Math.sin(cycle / 2 + 0.5) ** 2) *
        (0.54 + 0.46 * pulse) *
        (rumble + 0.42 * chest + 0.087 * air * pulse);
    } else if (kind === 'sigh' || kind === 'ear') {
      const env = kind === 'sigh' ? bell(u, 0.38, 0.31) : bell(u, 0.22, 0.11) + 0.53 * bell(u, 0.63, 0.14);
      phase += (tau * (208 - 96 * u)) / rate;
      v = env * (0.042 * air + 0.13 * chest + 0.062 * low + (kind === 'sigh' ? 0.031 * Math.sin(phase) : 0));
    } else {
      const second = kind === 'joy' && u > 0.46;
      const a = kind === 'joy' ? (second ? (u - 0.46) / 0.54 : u / 0.46) : u;
      const f0 =
        kind === 'curious'
          ? 235 + 195 * bell(a, 0.72, 0.24)
          : 196 + (second ? 74 : 0) + 146 * bell(a, 0.61, 0.21) - 52 * a;
      const roll = bell(a, 0.24, 0.25);
      flutter += (tau * (24 + 11 * a)) / rate;
      phase += (tau * (f0 + 8 * Math.sin(33 * t) + roll * 19 * Math.sin(flutter) + 10 * low)) / rate;
      const open = bell(a, 0.58, 0.2);
      const throat =
        0.111 * Math.sin(phase) +
        (0.034 + 0.048 * open) * Math.sin(2 * phase + 0.3) +
        0.026 * Math.sin(3 * phase) +
        0.014 * open * Math.sin(4 * phase);
      const trill = 1 - 0.47 * roll * (1 + Math.sin(flutter));
      const env = bell(a, 0.46, 0.39) * Math.sin(Math.PI * a) ** 0.47;
      v = (throat * trill + 0.045 * air + 0.082 * low) * env + 0.17 * chest * roll;
    }
    out[i] = v * Math.min(1, t / 0.038, (length - t) / 0.085);
  }
  return buffer;
}

// One voice per screen. Only the buffer source belongs to Kaya, never the shared context.
export function createKayaSounds(ctx) {
  let source = null,
    start = 0,
    kind = '';
  function stop() {
    if (source) {
      source.stop();
      source.disconnect();
      source = null;
    }
  }
  return {
    stop,
    get active() {
      return !!source;
    },
    play(next) {
      stop();
      const p = ctx.profile();
      if (
        !p?.comfort.kayaSounds ||
        p.comfort.screenReader ||
        ctx.voice.muted ||
        ctx.sfx.muted ||
        document.hidden
      )
        return;
      const ac = audioContext();
      if (!ac) return;
      try {
        const node = ac.createBufferSource();
        node.buffer = callBuffer(ac, next);
        node.connect(ac.destination);
        node.onended = () => {
          node.disconnect();
          if (source === node) source = null;
        };
        start = ac.currentTime;
        kind = next;
        node.start();
        source = node;
      } catch {
        /* Les réactions visuelles restent disponibles. */
      }
    },
    mouth() {
      if (!source || source.context.state !== 'running' || !['hello', 'joy', 'curious'].includes(kind))
        return 0;
      const t = (source.context.currentTime - start) / source.buffer.duration;
      return t >= 0 && t <= 1 ? 0.72 * Math.sin(Math.PI * t * (kind === 'joy' ? 2 : 1)) ** 2 : 0;
    },
  };
}
