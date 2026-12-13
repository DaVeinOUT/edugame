import { createKayaSounds } from '../services/kaya-sounds.js';
import { createPlayTime } from '../services/play-time.js';
import { DEN_TEMPLATE } from '../ui/den-template.js';
import { kayaMotionLimited } from '../ui/kaya.js';
import { icon } from '../ui/icons.js';
import { h } from '../ui/dom.js';

const words = { a: 'ananas', l: 'lion', m: 'moto' };
const names = { pet: 'câlin', play: 'papillon' };
const art = (name) =>
  name.startsWith('card-')
    ? 'assets/cards/son-' + name.slice(5) + '-160.webp'
    : ['idle-face', 'idle-34', 'aide', 'salut', 'fete', 'repos'].includes(name)
      ? 'assets/kaya/kaya-' + name + '.png'
      : 'assets/mots/mot-' + name + '.webp';
const tools = {
  wave: ['main', 'Coucou'],
  pet: ['coeur', 'Câlin'],
  play: ['papillon', 'Papillon'],
  sleep: ['lune', 'Sieste'],
  wake: ['soleil', 'Réveil'],
  read: ['livre', 'On lit ?'],
  return: ['maison', 'Je reviens'],
  joy: ['etoile', 'Bravo'],
  side: ['souris', 'Profil'],
  ear: ['cloche', 'Oreilles'],
  watch: ['ballon', 'Regard'],
  rest: ['nuage', 'Respirer'],
};
const hints = {
  1: 'Déplace ton doigt autour de Kaya ou essaie les quatre gestes.',
  2: 'Touche Kaya pour le caresser. Réveille-le en le touchant à nouveau.',
  3: 'Choisis ta carte sur l’étagère, puis touche « Je reviens ».',
};

export const den = { mount };

function mount(main, params, ctx) {
  const profile = ctx.profile();
  if (!profile) {
    ctx.home();
    return;
  }
  if (ctx.rested()) {
    ctx.restHome();
    return;
  }
  const { voice, store, router } = ctx;
  voice.stop();
  main.innerHTML = DEN_TEMPLATE;
  const $ = (q) => main.querySelector(q);
  const host = $('#kaya'),
    actions = $('#actions'),
    dialog = $('dialog');
  for (const el of main.querySelectorAll('[data-img]')) el.src = art(el.dataset.img);
  for (const [id, k] of [
    ['sound', 'sound'],
    ['settings', 'gear'],
    ['repeat', 'sound'],
    ['back', 'back'],
  ]) {
    $('#' + id).append(icon(k));
  }
  $('#back').onclick = () => router.back();
  const time = createPlayTime({ view: main, ctx, profileId: profile.id });
  const limit = store.device().dailyMinutes
    ? setInterval(() => {
        if (!document.hidden && ctx.rested()) ctx.restHome();
      }, 1000)
    : null;
  const controller = new AbortController();
  const { signal } = controller;
  const { comfort } = profile;
  const data = { card: comfort.kayaCard, style: comfort.kayaGame };
  let eraseFailed = false;
  function save() {
    const result = store.updateProfile(profile.id, (p) => ({
      ...p,
      comfort: {
        ...p.comfort,
        kayaCard: data.card,
        kayaGame: data.style,
        kayaLevel: level,
        kayaSounds: $('#sounds').checked,
      },
    }));
    const ok = result && store.flush() && store.status.persistent;
    eraseFailed = !ok && !data.card && !data.style;
  }
  const media = matchMedia('(prefers-reduced-motion: reduce)');
  const forcedMotion = () => comfort.reducedMotion || media.matches || kayaMotionLimited();
  const allowAudio = !voice.muted && !comfort.screenReader;
  let still = forcedMotion(),
    level = comfort.kayaLevel,
    mode = 'idle',
    since = 0,
    until = 0,
    idleAt = 0,
    side = false,
    quiz = false;
  let view,
    frame = 0,
    prev = 0,
    clock = 0,
    visible = true,
    destroyed = false;
  let sound = allowAudio,
    player = null,
    lastWord = '',
    lastCall = '';
  const fx = createKayaSounds(ctx);
  $('#sounds').checked = comfort.kayaSounds;
  $('#sound').disabled = !allowAudio;
  $('#sound').setAttribute('aria-pressed', String(sound));
  let x = 0,
    y = 0,
    lookUntil = 0,
    readingCount = 0,
    correct = 0,
    heard = false;
  const caption = $('#den-caption'),
    tip = $('#tip'),
    surprise = $('#surprise');
  const sayText = (s) => {
    caption.textContent = s;
  };
  const frozen = () => still || dialog.open || document.hidden || !visible;
  const calls = {
    hello: 'petit appel',
    purr: 'ronronnement',
    curious: 'trille',
    sigh: 'soupir',
    joy: 'double trille',
    ear: 'bruissement',
  };
  function repeatButton() {
    const repeat = $('#repeat');
    repeat.hidden = !sound || (!quiz && !lastWord && (!lastCall || !$('#sounds').checked));
    repeat.setAttribute(
      'aria-label',
      quiz
        ? 'Réécouter le mot'
        : lastWord
          ? 'Réécouter « ' + lastWord + ' »'
          : 'Réécouter le ' + calls[lastCall],
    );
  }

  function hush() {
    if (player) {
      player = null;
      voice.stop();
    }
    fx.stop();
  }
  // Seul le lecteur commun du jeu lit les fichiers. Une erreur ne lance jamais la synthèse.
  function word(slug) {
    if (!Object.values(words).includes(slug) && slug !== 'lama') return;
    lastWord = slug;
    repeatButton();
    if (!sound || document.hidden) return;
    let started = false;
    const request = voice.recordedWord(slug, () => {
      started = true;
      if (quiz) {
        heard = true;
        sayText('Touche le mot que tu as entendu.');
      }
    });
    player = request;
    request.then((ok) => {
      if (player !== request) return;
      player = null;
      if (ok === false || !started) sayText('Son indisponible. Tu peux réessayer.');
    });
  }
  function call(kind) {
    lastCall = kind;
    repeatButton();
    if (sound && !quiz) fx.play(kind);
  }
  function controls() {
    repeatButton();
    const ids =
      level === 1
        ? ['watch', 'ear', 'rest', 'side']
        : [
            'wave',
            'pet',
            'play',
            mode === 'sleep' ? 'wake' : 'sleep',
            ...(level === 3 ? ['read', 'return'] : ['joy', 'side']),
          ];
    const current = document.activeElement,
      focus = current?.dataset.action;
    if (actions.dataset.set !== ids.join()) {
      actions.dataset.set = ids.join();
      actions.replaceChildren(
        ...ids.map((k) =>
          h('button', { 'data-action': k }, h('img', { alt: '', src: art(tools[k][0]) }), tools[k][1]),
        ),
      );
      if (focus)
        actions
          .querySelector(
            '[data-action="' + (focus === 'wake' ? 'sleep' : focus === 'sleep' ? 'wake' : focus) + '"]',
          )
          ?.focus({ preventScroll: true });
    }
    for (const btn of actions.children)
      btn.setAttribute(
        'aria-pressed',
        String(
          btn.dataset.action === 'side'
            ? side
            : (btn.dataset.action === 'rest' ? 'breath' : btn.dataset.action) === mode,
        ),
      );
    host.setAttribute(
      'aria-label',
      mode === 'sleep' ? 'Réveiller Kaya' : level === 1 ? 'Attirer le regard de Kaya' : 'Caresser Kaya',
    );
    main.classList.toggle('night', mode === 'sleep');
    main.classList.toggle('reading-now', quiz);
    host.disabled = quiz;
    $('#hear').textContent = allowAudio ? 'Écouter' : $('#answers').hidden ? 'À toi !' : 'Voir le mot';
    actions.hidden = quiz;
    $('#reading').hidden = !quiz;
    tip.textContent = quiz ? 'Kaya attend ta réponse en silence.' : hints[level];
    if (level === 3 && !quiz && data.card)
      tip.textContent = 'Essaie un câlin ou le papillon, puis « Je reviens ».';
    if (still && !quiz) tip.textContent = 'Gestes réduits';
    if (quiz && !allowAudio) tip.textContent = 'Regarde le mot, puis retrouve-le.';
    $('#shelfTitle').textContent = level === 3 ? 'Ma carte préférée' : 'Mes cartes';
    $('#cards').setAttribute('aria-label', level === 3 ? 'Choisir ma carte préférée' : 'Écouter les cartes');
    for (const el of $('#cards').children) {
      el.disabled = quiz;
      if (level === 3) el.setAttribute('aria-pressed', String(el.dataset.card === data.card));
      else el.removeAttribute('aria-pressed');
    }
  }
  function pose() {
    const t = clock - since,
      gaze = clock < lookUntil && (!still || mode === 'watch');
    const s = {
      time: clock,
      breathing: mode === 'breath',
      still,
      quiz,
      side,
      pet: mode === 'pet',
      rest: mode === 'sleep',
      play: mode === 'play',
      ear: mode === 'ear' && t < 0.65,
      gazeX: gaze ? x : 0,
      gazeY: gaze ? y : 0,
      clip:
        {
          wave: 'greeting',
          joy: 'celebrating',
          sleep: 'resting',
          encourage: 'encouraging',
          ear: 'attentive',
          card: 'helping',
          pet: 'idle',
        }[mode] || 'idle',
    };
    s.mouth = fx.mouth();
    // A single quiet glance towards the shelf, only in free play.
    if (level === 3 && data.card && mode === 'idle' && !still && !quiz && !player && !fx.active && !gaze) {
      const u = (clock - idleAt - 13) / 3;
      if (u > 0 && u < 1) {
        const glance = Math.sin(Math.PI * u) ** 2;
        s.gazeX = -glance * 0.82;
        s.gazeY = -glance * 0.53;
      }
    }
    if (quiz) {
      s.clip = mode === 'encourage' ? 'encouraging' : 'idle';
      s.gazeX = s.gazeY = 0;
      s.side = false;
    }
    const obj = surprise.firstChild;
    if (obj) {
      const u = still ? 0.2 : Math.min(t / 5.6, 1);
      let dx = 0.68,
        dy = -0.15;
      if (mode === 'play' || mode === 'watch') {
        dx = 0.76 * Math.cos(u * 2 * Math.PI);
        dy = -0.15 + 0.36 * Math.sin(u * 4 * Math.PI);
        s.gazeX = dx * 1.28;
        s.gazeY = dy;
      }
      if (mode === 'card') {
        s.gazeX = -0.85;
        s.gazeY = 0.48;
      }
      if (mode === 'pet') {
        dx = 0.58;
        dy = -0.16 - (still ? 0 : 0.145 * t);
      }
      if (obj.classList.contains('gift')) {
        dx = -0.86;
        dy = 0.62;
      }
      obj.style.left = 50 + dx * 45 + '%';
      obj.style.top = 48 + dy * 38 + '%';
      obj.style.rotate = (still ? 0 : Math.sin(t * 5) * 7) + 'deg';
    }
    return s;
  }
  function draw(dt = 0) {
    if (document.hidden || !visible || destroyed) return;
    const s = pose();
    if (view) {
      try {
        view.paint(s, dt);
        return;
      } catch {
        fallback();
      }
    }
    const key =
      {
        encourage: 'aide',
        wave: 'salut',
        sleep: 'repos',
        pet: 'repos',
        joy: 'fete',
        card: 'aide',
        play: 'aide',
        watch: 'aide',
        ear: 'aide',
      }[mode] || (side ? 'idle-34' : 'idle-face');
    const el = $('#fallback');
    if (el.dataset.img !== key) {
      el.dataset.img = key;
      el.src = art(key);
    }
  }
  let stillTimer;
  function endGesture() {
    mode = 'idle';
    until = 0;
    surprise.replaceChildren();
    idleAt = clock;
    controls();
  }
  function holdPose() {
    clearTimeout(stillTimer);
    if (!destroyed && still && until && !dialog.open && !document.hidden && visible) {
      stillTimer = setTimeout(
        () => {
          endGesture();
          draw();
        },
        Math.max(200, (until - clock) * 1000),
      );
    }
  }
  function tick(now) {
    frame = 0;
    if (still || dialog.open || !visible || document.hidden || destroyed) return;
    if (now - prev >= 1000 / 32) {
      const dt = prev ? Math.min(0.08, (now - prev) / 1000) : 0;
      prev = now;
      clock += dt;
      if (until && clock >= until) endGesture();
      if (!quiz && mode === 'idle' && level > 1 && !player && !fx.active && clock - idleAt > 48) {
        change('sleep', 'Une petite sieste…', 0);
      }
      draw(dt);
    }
    frame = requestAnimationFrame(tick);
  }
  function run() {
    if (destroyed) return;
    cancelAnimationFrame(frame);
    frame = 0;
    prev = 0;
    holdPose();
    if (frozen()) {
      if (document.hidden || dialog.open || !visible) hush();
      draw();
      return;
    }
    frame = requestAnimationFrame(tick);
  }
  function change(next, text, duration = 3, item = '') {
    hush();
    lastWord = lastCall = '';
    lookUntil = 0;
    mode = next;
    since = idleAt = clock;
    until = duration ? clock + duration : 0;
    surprise.replaceChildren();
    if (item) {
      const pic = new Image();
      pic.alt = '';
      pic.src = art(item);
      if (item.startsWith('card-')) pic.className = 'gift';
      surprise.append(pic);
    }
    sayText(text);
    controls();
    holdPose();
    draw();
  }
  function favorite(letter) {
    if (level === 3) {
      data.card = letter;
      save();
    }
    change(
      'card',
      level === 3 ? 'Je garde ta carte ' + words[letter] + ' !' : 'Voici la carte ' + words[letter] + ' !',
      4,
      'card-' + letter,
    );
    word(words[letter]);
  }
  function act(k) {
    if (k === 'side') {
      side = !side;
      change('idle', side ? 'Regarde ma queue !' : 'Me revoilà !', 0);
      return;
    }
    if (k === 'watch') {
      change('watch', 'Je suis le ballon des yeux.', 5.6, 'ballon');
      return;
    }
    if (k === 'ear') {
      change('ear', 'Tiens… un petit bruit !', 2.4);
      call('ear');
      return;
    }
    if (k === 'rest') {
      change('breath', 'On respire doucement.', 6.8);
      return;
    }
    if (k === 'sleep') {
      change('sleep', 'Je ferme les yeux…', 0);
      call('sigh');
      return;
    }
    if (k === 'read') {
      reading();
      return;
    }
    if (k === 'return') {
      side = false;
      const wordName = words[data.card];
      const phrase = wordName ? 'Te revoilà ! Ta carte ' + wordName + ' !' : 'Te revoilà !';
      const item = wordName
        ? 'card-' + data.card
        : data.style === 'play'
          ? 'papillon'
          : data.style === 'pet'
            ? 'coeur'
            : '';
      change(data.style === 'pet' ? 'pet' : data.style === 'play' ? 'joy' : 'wave', phrase, 3.8, item);
      call(data.style === 'pet' ? 'purr' : data.style === 'play' ? 'joy' : 'hello');
      tip.textContent =
        data.style === 'pet'
          ? 'Kaya se souvient du câlin.'
          : data.style === 'play'
            ? 'Kaya se souvient de votre jeu.'
            : wordName
              ? 'Kaya a gardé ta carte préférée.'
              : hints[3];
      return;
    }
    if (k === 'pet' || k === 'play') {
      if (level === 3) {
        data.style = k;
        save();
      }
      if (k === 'pet') {
        change('pet', 'Rrrr… encore un câlin !', 2.6, 'coeur');
        call('purr');
      } else {
        change('play', 'Oh ! Un papillon !', 5.6, 'papillon');
        call('curious');
      }
      return;
    }
    if (k === 'joy') {
      change('joy', 'On a réussi !', 3.1, 'etoile');
      call('joy');
      return;
    }
    change('wave', k === 'wake' ? 'Quel bon dodo !' : 'Coucou, toi !', 3.1);
    call('hello');
  }
  const silentHint = allowAudio ? 'Active le son pour écouter.' : 'Touche « Voir le mot ».';
  // Variante de mémoire visuelle pour les profils sans lecture audio. Aucun score.
  function showWord() {
    heard = false;
    $('#answers').hidden = true;
    $('#hear').textContent = 'À toi !';
    sayText('lama');
  }
  function hideWord() {
    heard = true;
    $('#answers').hidden = false;
    $('#hear').textContent = 'Voir le mot';
    sayText('Retrouve le mot.');
    $('#answers button').focus();
  }
  function reading() {
    quiz = true;
    heard = false;
    side = false;
    $('#answers').hidden = false;
    correct = ++readingCount % 2;
    $('#answers').replaceChildren(
      ...(correct ? ['lala', 'lama'] : ['lama', 'lala']).map((txt, i) =>
        h('button', { 'data-i': String(i) }, txt),
      ),
    );
    change('idle', sound ? 'Écoute, puis choisis.' : silentHint, 0);
    $('#hear').focus({ preventScroll: true });
  }
  function listen() {
    if (!allowAudio) {
      change('idle', '', 0);
      if ($('#answers').hidden) hideWord();
      else showWord();
      return;
    }
    if (!sound) {
      sayText(silentHint);
      return;
    }
    heard = false;
    change('idle', 'Écoute, puis choisis.', 0);
    word('lama');
  }
  function finishReading() {
    quiz = false;
    change('idle', 'On se retrouve ici.', 0);
    $('[data-action="read"]').focus({ preventScroll: true });
  }
  $('#answers').onclick = (e) => {
    const btn = e.target.closest('button');
    if (!btn || !quiz) return;
    if ((allowAudio && !sound) || !heard) {
      sayText(sound ? 'Écoute le mot d’abord.' : silentHint);
      $('#hear').focus();
      return;
    }
    if (Number(btn.dataset.i) !== correct) {
      change(
        'encourage',
        allowAudio ? 'Prends ton temps. Réécoute.' : 'Prends ton temps. Regarde encore.',
        2.5,
      );
      $('#hear').focus();
      return;
    }
    quiz = false;
    change('joy', 'Tu as trouvé « lama » !', 3.2, 'etoile');
    call('joy');
    $('[data-action="read"]').focus({ preventScroll: true });
  };
  $('#leave').onclick = finishReading;
  $('#hear').onclick = listen;
  $('#repeat').onclick = () => {
    if (quiz) {
      listen();
      return;
    }
    hush();
    if (lastWord) word(lastWord);
    else if (lastCall) call(lastCall);
  };
  $('#sound').onclick = (e) => {
    sound = !sound;
    hush();
    e.currentTarget.setAttribute('aria-pressed', String(sound));
    if (quiz) {
      if (sound) {
        sayText('Écoute, puis choisis.');
        $('#hear').focus({ preventScroll: true });
      } else {
        heard = false;
        sayText('Le son est coupé.');
      }
    }
    repeatButton();
    draw();
  };
  for (const btn of main.querySelectorAll('.den-levels button'))
    btn.onclick = () => {
      level = Number(btn.dataset.level);
      quiz = side = false;
      main.dataset.level = level;
      save();
      for (const b of main.querySelectorAll('.den-levels button'))
        b.setAttribute('aria-pressed', String(b === btn));
      if (level === 1) change('idle', 'Bouge ton doigt, je te regarde.', 0);
      if (level === 2) change('wave', 'Touche ma tête !', 3);
      if (level === 3)
        change(
          'wave',
          data.card ? 'J’ai gardé ta carte ' + words[data.card] + ' !' : 'Choisis une carte pour nous !',
          3,
        );
    };
  for (const [letter, name] of Object.entries(words)) {
    const b = document.createElement('button');
    b.dataset.card = letter;
    b.setAttribute('aria-label', 'Carte ' + name);
    b.append(h('img', { alt: '', src: art('card-' + letter) }));
    b.onclick = () => favorite(letter);
    $('#cards').append(b);
  }
  actions.onclick = (e) => {
    const b = e.target.closest('button');
    if (b) act(b.dataset.action);
  };
  let stroke = null;
  host.addEventListener('pointerdown', (e) => {
    stroke = { x: e.clientX, y: e.clientY, fired: false };
  });
  host.addEventListener('pointercancel', () => {
    stroke = null;
  });
  host.addEventListener('pointermove', (e) => {
    if (!stroke || stroke.fired || !e.buttons || quiz || mode === 'sleep' || level === 1) return;
    if (Math.hypot(e.clientX - stroke.x, e.clientY - stroke.y) > 18) {
      stroke.fired = true;
      act('pet');
    }
  });
  host.onclick = (e) => {
    if (!stroke?.fired || e.detail === 0) act(mode === 'sleep' ? 'wake' : level === 1 ? 'watch' : 'pet');
    stroke = null;
  };
  $('.den-stage').addEventListener('pointermove', (e) => {
    if (quiz || mode !== 'idle' || still || dialog.open) return;
    const r = host.getBoundingClientRect();
    const clamp = (n) => Math.min(1, Math.max(-1, n));
    x = clamp((2 * (e.clientX - r.left)) / r.width - 1);
    y = clamp((2 * (e.clientY - r.top)) / r.height - 0.75);
    lookUntil = clock + 1.6;
    idleAt = clock;
  });
  function info() {
    $('#details').textContent =
      (view ? 'Kaya en 3D. ' : 'Poses fixes de secours. ') +
      (allowAudio
        ? 'Une voix humaine lit uniquement les mots des cartes et de l’exercice.'
        : 'Le jeu est silencieux. Tu peux lire le mot à l’écran.');
    if (eraseFailed) {
      $('#memory').textContent =
        'Effacement impossible sur cet appareil. Les préférences précédentes peuvent revenir au rechargement.';
      return;
    }
    $('#memory').textContent =
      (store.degraded ? 'Mémoire temporaire' : 'Mémoire de ce profil') +
      ' · ' +
      ([words[data.card], names[data.style]].filter(Boolean).join(' et ') || 'aucune préférence');
  }
  $('#sounds').onchange = () => {
    save();
    repeatButton();
  };
  let removeOverlay;
  $('#settings').onclick = () => {
    dialog.showModal();
    info();
    run();
    removeOverlay = router.pushOverlay(closeSettings);
  };
  // The native close event is queued. Release the router overlay synchronously so
  // a Back immediately after Escape reaches the hub.
  function closeSettings(event) {
    event?.preventDefault();
    removeOverlay?.();
    removeOverlay = null;
    dialog.close();
    if (!destroyed) {
      controls();
      run();
    }
  }
  dialog.oncancel = closeSettings;
  $('dialog form').onsubmit = closeSettings;
  $('#clear').onclick = () => {
    data.card = data.style = '';
    save();
    if (!quiz) change('idle', 'On recommence ensemble.', 0);
    info();
  };
  let localStill = false;
  function motion() {
    still = forcedMotion() || localStill;
    main.classList.toggle('still', still);
    $('#still').checked = still;
    $('#still').disabled = forcedMotion();
    controls();
    run();
  }
  $('#still').onchange = (e) => {
    localStill = e.target.checked;
    motion();
  };
  media.addEventListener('change', motion, { signal });
  main.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !dialog.open && quiz) finishReading();
  });
  document.addEventListener('visibilitychange', run, { signal });
  const observer = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    run();
  });
  observer.observe(host);
  const resize = new ResizeObserver(() => {
    view?.resize();
    draw();
  });
  resize.observe(host);
  function fallback() {
    view?.destroy();
    view = null;
    $('#fallback').hidden = false;
    $('#render').textContent = 'Poses fixes · 3D indisponible';
  }
  main.dataset.level = level;
  for (const btn of main.querySelectorAll('.den-levels button'))
    btn.setAttribute('aria-pressed', String(Number(btn.dataset.level) === level));
  if (level === 3) {
    change(
      data.style === 'pet' ? 'pet' : data.style === 'play' ? 'joy' : 'wave',
      data.card ? 'Te revoilà ! Ta carte ' + words[data.card] + ' !' : 'Coucou ! Touche ma tête.',
      3.1,
      data.card ? 'card-' + data.card : '',
    );
  } else if (level === 2) change('wave', 'Touche ma tête !', 3);
  else change('idle', 'Bouge ton doigt, je te regarde.', 0);
  motion();
  async function load() {
    const { createDenView } = await import('../ui/kaya-den-3d.js');
    if (destroyed) return;
    const scene = await createDenView(host, signal, () => {
      fallback();
      draw();
    });
    if (destroyed) {
      scene.destroy();
      return;
    }
    view = scene;
    $('#fallback').hidden = true;
    $('#render').textContent = '';
    draw();
  }
  load().catch(() => {
    if (!destroyed) {
      fallback();
      draw();
    }
  });
  function cleanup() {
    if (destroyed) return;
    destroyed = true;
    controller.abort();
    clearInterval(limit);
    clearTimeout(stillTimer);
    cancelAnimationFrame(frame);
    observer.disconnect();
    resize.disconnect();
    removeOverlay?.();
    hush();
    view?.destroy();
    view = null;
    time.finish();
  }
  const offHide = ctx.onPageHide(cleanup);
  return () => {
    offHide();
    cleanup();
  };
}
