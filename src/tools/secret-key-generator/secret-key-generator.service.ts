export const sizes = [128, 256, 512] as const;
export const encodings = ['Hex', 'Base64', 'Base64URL'] as const;

export function generateKey(bits: (typeof sizes)[number], source: Pick<Crypto, 'getRandomValues'> = crypto) {
  return source.getRandomValues(new Uint8Array(bits / 8));
}

export function encodeKey(bytes: Uint8Array, encoding: (typeof encodings)[number]) {
  if (encoding === 'Hex') {
    return Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')).join('');
  }

  const base64 = btoa(String.fromCodePoint(...bytes));
  return encoding === 'Base64' ? base64 : base64.replaceAll('+', '-').replaceAll('/', '_').replaceAll('=', '');
}
