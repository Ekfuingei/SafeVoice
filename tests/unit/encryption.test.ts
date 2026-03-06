import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { encrypt, decrypt } from '@/lib/encryption';

describe('encryption', () => {
  const originalEnv = process.env;
  beforeEach(() => {
    process.env = { ...originalEnv, NODE_ENV: 'test' };
    delete process.env.ENCRYPTION_KEY;
  });
  afterEach(() => {
    process.env = originalEnv;
  });

  it('encrypts and decrypts text', () => {
    const text = 'sensitive report content';
    const { encrypted, iv } = encrypt(text);
    expect(encrypted).toBeTruthy();
    expect(iv).toBeTruthy();
    expect(encrypted).not.toBe(text);
    expect(decrypt(encrypted, iv)).toBe(text);
  });

  it('produces different ciphertext for same plaintext (IV varies)', () => {
    const text = 'same text';
    const a = encrypt(text);
    const b = encrypt(text);
    expect(a.encrypted).not.toBe(b.encrypted);
    expect(a.iv).not.toBe(b.iv);
    expect(decrypt(a.encrypted, a.iv)).toBe(text);
    expect(decrypt(b.encrypted, b.iv)).toBe(text);
  });

  it('handles empty string', () => {
    const { encrypted, iv } = encrypt('');
    expect(decrypt(encrypted, iv)).toBe('');
  });

  it('handles unicode', () => {
    const text = 'Texte en français avec accents: é à ù';
    const { encrypted, iv } = encrypt(text);
    expect(decrypt(encrypted, iv)).toBe(text);
  });

  it('throws on invalid IV', () => {
    const { encrypted } = encrypt('test');
    expect(() => decrypt(encrypted, 'invalid-hex')).toThrow();
  });
});
