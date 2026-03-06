import { describe, it, expect } from 'vitest';
import { generateCaseCode } from '@/lib/case-code';

describe('generateCaseCode', () => {
  it('returns format SV-CM-XXXX-XX', () => {
    const code = generateCaseCode();
    expect(code).toMatch(/^SV-CM-[A-Z0-9]{4}-[A-Z0-9]{2}$/);
    expect(code).toHaveLength(12);
  });

  it('starts with SV-CM-', () => {
    expect(generateCaseCode()).toMatch(/^SV-CM-/);
  });

  it('uses valid charset (no I, O, 0, 1)', () => {
    const codes = Array.from({ length: 50 }, () => generateCaseCode());
    const parts = codes.flatMap((c) => c.replace('SV-CM-', '').split('-').join('').split(''));
    const invalid = ['I', 'O', '0', '1'];
    parts.forEach((ch) => expect(invalid).not.toContain(ch));
  });

  it('generates different codes on different calls', () => {
    const codes = new Set(Array.from({ length: 100 }, () => generateCaseCode()));
    expect(codes.size).toBeGreaterThan(1);
  });
});
