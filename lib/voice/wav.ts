/** Speech as a 16 kHz mono WAV file. Every browser can make it, and Sarvam recommends it. Quiet speech is turned up. */
export function toWav(chunks: Float32Array[], rate: number): Blob {
  const total = chunks.reduce((t, c) => t + c.length, 0);
  const all = new Float32Array(total);
  let at = 0, peak = 0;
  for (const c of chunks) { all.set(c, at); at += c.length; }
  for (const v of all) peak = Math.max(peak, Math.abs(v));
  const gain = peak ? Math.min(8, 0.8 / peak) : 1;

  const step = rate / 16000, count = Math.floor(total / step);
  const view = new DataView(new ArrayBuffer(44 + count * 2));
  const word = (o: number, s: string) => [...s].forEach((c, i) => view.setUint8(o + i, c.charCodeAt(0)));
  word(0, "RIFF"); view.setUint32(4, 36 + count * 2, true); word(8, "WAVEfmt ");
  view.setUint32(16, 16, true); view.setUint16(20, 1, true); view.setUint16(22, 1, true);
  view.setUint32(24, 16000, true); view.setUint32(28, 32000, true); view.setUint16(32, 2, true); view.setUint16(34, 16, true);
  word(36, "data"); view.setUint32(40, count * 2, true);
  for (let i = 0; i < count; i++) {
    const from = Math.floor(i * step), to = Math.max(from + 1, Math.floor((i + 1) * step));
    let sum = 0;
    for (let j = from; j < to; j++) sum += all[j];
    view.setInt16(44 + i * 2, Math.max(-1, Math.min(1, (sum / (to - from)) * gain)) * 32767, true);
  }
  return new Blob([view], { type: "audio/wav" });
}
