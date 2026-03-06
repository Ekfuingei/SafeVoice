import { describe, it, expect } from 'vitest';
import { brand } from '@/lib/brand';

describe('brand', () => {
  it('has required keys', () => {
    expect(brand.name).toBe('SafeVoice');
    expect(brand.nameFull).toBe('SafeVoice Cameroon');
    expect(brand.taglineEn).toBeTruthy();
    expect(brand.taglineFr).toBeTruthy();
  });

  it('caseCodeFormat matches expected pattern', () => {
    expect(brand.caseCodeFormat).toMatch(/^SV-CM-/);
  });

  it('url is defined', () => {
    expect(brand.url).toBeTruthy();
    expect(brand.url).toMatch(/^https?:\/\//);
  });
});
