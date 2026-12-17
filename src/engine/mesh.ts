/** Convert Classic's position/RGB vertex stream without changing collision geometry. */
export function splitMesh(data: ArrayLike<number>, start = 0, count = data.length / 6 - start) {
  if (!Number.isSafeInteger(start) || !Number.isSafeInteger(count) || start < 0 || count < 0 || data.length % 6 || (start + count) * 6 > data.length || start % 3 || count % 3) throw new RangeError('Invalid triangle range');
  const positions = new Float32Array(count * 3), colors = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) for (let j = 0; j < 3; j++) {
    const p = data[(start + i) * 6 + j], c = data[(start + i) * 6 + j + 3];
    if (!Number.isFinite(p) || !Number.isFinite(c)) throw new RangeError('Non-finite mesh');
    positions[i * 3 + j] = p; colors[i * 3 + j] = c;
  }
  return { positions, colors };
}
