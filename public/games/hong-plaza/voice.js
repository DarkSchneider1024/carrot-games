// 劇情配音：每段劇情一個檔 vo/<段名>.mp3，vo/vo.json 記每一句的 [開始, 長度]；沒有配音的句子照舊用打字聲
export function createVoice({ Snd, V }) {
  let map = {}, src = null, gain = null, vol = .9, want = '', tk = 0, until = 0; const buf = {};
  const ready = fetch('vo/vo.json' + V).then(r => r.ok ? r.json() : {}).then(j => { map = j; }).catch(() => {});
  const load = k => buf[k] ||= fetch(`vo/${k}.mp3${V}`).then(r => { if (!r.ok) throw 0; return r.arrayBuffer(); }).then(b => Snd.ac.decodeAudioData(b)).catch(() => { delete buf[k]; return null; });
  const stop = () => { tk++; want = ''; until = 0; if (src) { const c = Snd.ac, g = src.g; try { g.gain.cancelScheduledValues(c.currentTime); g.gain.setTargetAtTime(0, c.currentTime, .02); src.stop(c.currentTime + .15); } catch {} src = null; } };
  return {
    ready, stop, has: (k, i) => vol > 0 && !!Snd.ac && !!map[k]?.[i], get map() { return map; },
    level(v) { vol = v; if (gain) gain.gain.value = v; },
    // 還在下載或還在念
    get busy() { return !!want || !!src && Snd.ac.currentTime < until; },
    async say(k, i) {
      stop(); if (!this.has(k, i)) return; const id = tk, c = Snd.ac; want = k; setTimeout(() => { if (id === tk && want) want = ''; }, 5000);
      const b = await load(k); if (id !== tk) return; want = ''; if (!b) return; for (const q in buf) if (q !== k) delete buf[q];
      if (!gain) { gain = c.createGain(); gain.connect(c.destination); } gain.gain.value = vol;
      const [o, d] = map[k][i], s = c.createBufferSource(), g = s.g = c.createGain(); s.buffer = b; s.connect(g).connect(gain); g.gain.setValueAtTime(0, c.currentTime); g.gain.linearRampToValueAtTime(1, c.currentTime + .01); g.gain.setValueAtTime(1, c.currentTime + Math.max(.02, d - .025)); g.gain.linearRampToValueAtTime(0, c.currentTime + d - .002); s.start(0, o, d); src = s; until = c.currentTime + d; Snd.voice?.(d);
    },
  };
}
