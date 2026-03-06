// Generate anonymous case code: SV-CM-XXXX-XX

const CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

export function generateCaseCode(): string {
  const part1 = Array.from({ length: 4 }, () =>
    CHARS[Math.floor(Math.random() * CHARS.length)]
  ).join('');
  const part2 = Array.from({ length: 2 }, () =>
    CHARS[Math.floor(Math.random() * CHARS.length)]
  ).join('');
  return `SV-CM-${part1}-${part2}`;
}
