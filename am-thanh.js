/* Âm thanh trên iPhone, iPad: mặc định iOS tắt tiếng trang web khi máy để im lặng.
   Báo cho iOS đây là trang phát âm thanh (iOS 17 trở lên), lúc dùng micro thì chuyển sang vừa thu vừa phát, xong trả về như cũ. */
(() => {
  const s = navigator.audioSession; if (!s) return;
  const set = t => { try { if (s.type !== t) s.type = t; } catch(e){} }, back = () => setTimeout(set, 80, 'playback');
  set('playback');
  const md = navigator.mediaDevices;
  if (md && md.getUserMedia){ const g = md.getUserMedia.bind(md);
    md.getUserMedia = c => { if (!c || !c.audio) return g(c); set('play-and-record'); return g(c).then(st => { const ts = st.getAudioTracks(), chk = () => { if (ts.every(t => t.readyState === 'ended')) back(); }; ts.forEach(t => { const f = t.stop.bind(t); t.stop = () => { f(); chk(); }; t.addEventListener('ended', chk); }); return st; }, e => { back(); throw e; }); }; }
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (SR && SR.prototype && SR.prototype.start){ const f = SR.prototype.start; SR.prototype.start = function(){ set('play-and-record'); this.addEventListener('end', back, {once: true}); try { return f.apply(this, arguments); } catch(e){ back(); throw e; } }; }
})();
