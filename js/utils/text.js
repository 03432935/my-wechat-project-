export function wrapLines(ctx, text, maxWidth) {
  if (!text) return [''];
  const words = String(text).split('');
  const lines = [];
  let line = '';

  words.forEach((char) => {
    const test = line + char;
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line);
      line = char;
    } else {
      line = test;
    }
  });

  if (line) lines.push(line);
  return lines;
}
