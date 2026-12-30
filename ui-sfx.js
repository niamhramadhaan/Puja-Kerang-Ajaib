/* Title music and sound effects; sources, licences and edits in audio/SOURCES.md. */
(() => {
  'use strict';
  const assets = {
    button: 'audio/ui-bubble.wav',
    refill: 'audio/refill-bubbles.wav',
    ritual: 'audio/ritual-chant.mp3',
    wipe: 'audio/bubble-wipe.mp3',
    music: 'audio/title-aloha-oe.mp3',
    stretch: 'audio/rope-stretch.mp3'
  };
  const players = {};
  const effects = {
    press: ['button', .74], start: ['wipe', .5],
    credits: ['button', .74], back: ['button', .74],
    recharge: ['ritual', .55], tick: ['refill', .69], full: ['refill', 1], award: ['refill', 1]
  };
  let activated = false, lastGesture = -Infinity;
  for (const [key, path] of Object.entries(assets)) {
    try {
      const clip = new Audio(path);
      clip.preload = 'auto';
      players[key] = clip;
    } catch {}
  }
  function play(kind, gesture = false) {
    if (!Object.prototype.hasOwnProperty.call(effects, kind) || document.hidden) return;
    if (gesture && navigator.userActivation && !navigator.userActivation.isActive) return;
    if (gesture) {
      const now = performance.now();
      if (now - lastGesture < 60) return;
      lastGesture = now;
      activated = true;
    }
    if (!activated) return;
    const [key, volume] = effects[kind], clip = players[key];
    if (!clip) return;
    try {
      clip.pause();
      clip.currentTime = 0;
      clip.volume = volume;
      clip.play()?.catch(() => {});
    } catch {
      // A denied playback must never block the menu or refill.
    }
  }
  const rope = players.stretch;
  if (rope) { rope.loop = true; rope.volume = .5; }
  // Called every frame; it resumes where it stopped, so repeated pulls sound different.
  function stretch(on) {
    if (!rope || on !== rope.paused) return;
    if (on) rope.play()?.catch(() => {});
    else rope.pause();
  }
  const music = players.music;
  let onTitle = Boolean(music);
  // Autoplay is usually blocked until the first gesture, so each one retries.
  const startMusic = () => {
    if (onTitle && !document.hidden) music.play()?.catch(() => {});
  };
  function stopMusic() {
    if (!onTitle) return;
    onTitle = false;
    const from = music.volume, began = performance.now();
    const fade = () => {
      const left = 1 - (performance.now() - began) / 600;
      if (left <= 0) { music.pause(); return; }
      music.volume = from * Math.min(1, left);
      requestAnimationFrame(fade);
    };
    fade();
  }
  if (music) {
    music.loop = true;
    music.volume = .35;
    for (const type of ['pointerup', 'keydown']) document.addEventListener(type, startMusic, true);
    startMusic();
  }
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) for (const clip of Object.values(players)) clip.pause();
    else startMusic();
  });
  function addCredit() {
    const back = document.getElementById('entry-credit-back');
    if (!back || document.getElementById('foley-credit')) return;
    const wrap = document.createElement('div');
    wrap.id = 'foley-credit';
    wrap.className = 'entry-credit-line';
    wrap.style.marginTop = '.5rem';
    const heading = document.createElement('strong');
    heading.textContent = 'Musik & efek suara';
    const info = document.createElement('small');
    info.append('Rekaman: el_boss, BMacZero, ristooooo1, mariethompson (Openverse / Freesound, CC0). Musik judul, puja, transisi gelembung, dan regangan tali: milik pemegang hak masing-masing. ');
    const source = document.createElement('a');
    source.href = 'audio/SOURCES.md';
    source.textContent = 'Sumber & lisensi';
    source.target = '_blank';
    source.rel = 'noopener';
    info.append(source);
    wrap.append(heading, info);
    back.before(wrap);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', addCredit, {once:true});
  else addCredit();
  window.conchUiSound = Object.freeze({ play, stopMusic, stretch });
})();
