/* Âm thanh nhẹ cho Tủ ngăn kéo, tổng hợp ngay trên máy nên không cần tệp nào.
   Loại "ambient": trên iPhone không ngắt nhạc đang nghe và im khi máy gạt sang chế độ im lặng. */
self.AM = (() => {
  let cx = null, out = null, wet = null, buf = null, on = true;
  try { on = localStorage.getItem('tu-am') !== '0'; } catch {}
  const N = [523.25, 587.33, 659.25, 783.99, 880, 1046.5, 1174.66, 1318.5];
  function ready() {
    if (!on) return false;
    try {
      if (!cx) {
        if (navigator.audioSession) try { navigator.audioSession.type = 'ambient'; } catch {}
        cx = new (window.AudioContext || window.webkitAudioContext)();
        out = cx.createGain(); out.gain.value = .55; out.connect(cx.destination);
        // tiếng vọng nhỏ cho mềm
        wet = cx.createDelay(.5); wet.delayTime.value = .19; const fb = cx.createGain(), lp = cx.createBiquadFilter(), g = cx.createGain(); fb.gain.value = .28; lp.type = 'lowpass'; lp.frequency.value = 1800; g.gain.value = .3;
        wet.connect(lp); lp.connect(fb); fb.connect(wet); lp.connect(g); g.connect(out);
        buf = cx.createBuffer(1, cx.sampleRate, cx.sampleRate); const d = buf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      }
      if (cx.state !== 'running') cx.resume();
      return true;
    } catch { return false; }
  }
  // nốt mềm như phím gỗ
  const note = (f, at = 0, v = .1, len = .7) => { const t = cx.currentTime + at; [[1, v], [2, v * .22], [3.01, v * .08]].forEach(([m, a]) => { const o = cx.createOscillator(), g = cx.createGain(); o.type = 'sine'; o.frequency.value = f * m; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(a, t + .008); g.gain.exponentialRampToValueAtTime(.0001, t + len / m); o.connect(g); g.connect(out); g.connect(wet); o.start(t); o.stop(t + len + .05); }); };
  // tiếng xào của gỗ hoặc giấy
  const air = (f0, f1, len, v, at = 0, q = 1.2) => { const t = cx.currentTime + at, s = cx.createBufferSource(), b = cx.createBiquadFilter(), g = cx.createGain(); s.buffer = buf; b.type = 'bandpass'; b.Q.value = q; b.frequency.setValueAtTime(f0, t); b.frequency.exponentialRampToValueAtTime(f1, t + len); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + len * .25); g.gain.exponentialRampToValueAtTime(.0001, t + len); s.connect(b); b.connect(g); g.connect(out); s.start(t, Math.random() * .5, len + .02); };
  const knock = (f, at = 0, v = .14) => { const t = cx.currentTime + at, o = cx.createOscillator(), g = cx.createGain(); o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(f * .55, t + .09); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0001, t + .13); o.connect(g); g.connect(out); o.start(t); o.stop(t + .15); };
  const S = {
    keo() { air(260, 760, .3, .16); knock(170, .26); },
    dong() { air(700, 240, .22, .12); knock(140, .2, .16); },
    lat() { air(2600, 5200, .11, .07, 0, .8); note(N[3], .05, .06, .5); },
    ke() { note(N[Math.floor(Math.random() * 3) + 1], 0, .05, .45); },
    cat() { [N[0], N[2], N[4]].forEach((f, i) => note(f, i * .09, .07, .9)); knock(150, .3, .1); },
    nho() { note(N[2], 0, .07); note(N[5], .1, .06); },
    quen() { note(N[1] / 2, 0, .07, .6); },
    cham() { note(N[Math.floor(Math.random() * N.length)], 0, .045, .8); },
    khoa() { knock(210, 0, .09); knock(190, .08, .07); }
  };
  return { play: n => { if (ready()) try { S[n]?.(); } catch {} }, get on() { return on; }, set(v) { on = !!v; try { localStorage.setItem('tu-am', on ? '1' : '0'); } catch {} if (on) this.play('nho'); } };
})();
