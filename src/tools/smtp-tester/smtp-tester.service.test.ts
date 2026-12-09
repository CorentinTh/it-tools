import { describe, expect, it } from 'vitest';
import { type SmtpTestRequest, isValidEmail, validateRequest } from './smtp-tester.service';

const base: SmtpTestRequest = {
  server: 'smtp.example.com',
  port: 587,
  security: 'tls',
  username: 'user',
  password: 'secret',
  sendTestEmail: false,
};

describe('smtp-tester', () => {
  describe('isValidEmail', () => {
    it('accepts normal addresses and trims spaces', () => {
      expect(isValidEmail('me@example.com')).toBe(true);
      expect(isValidEmail('  me@example.com ')).toBe(true);
    });

    it('rejects malformed addresses', () => {
      expect(isValidEmail('')).toBe(false);
      expect(isValidEmail('nope')).toBe(false);
      expect(isValidEmail('me@example')).toBe(false);
    });
  });

  describe('validateRequest', () => {
    it('returns no errors for a complete request', () => {
      expect(validateRequest(base)).toEqual([]);
    });

    it('flags missing fields and bad ports', () => {
      expect(validateRequest({ ...base, server: ' ', username: '', password: '', port: 70000 })).toEqual([
        'Server is required.',
        'Port must be a number between 1 and 65535.',
        'Username is required.',
        'Password is required.',
      ]);
    });

    it('checks sender and recipient only when sending a test email', () => {
      expect(validateRequest({ ...base, sender: 'bad' })).toEqual([]);
      expect(validateRequest({ ...base, sendTestEmail: true, sender: 'bad', recipient: 'you@example.com' })).toEqual([
        'Sender must be a valid email address.',
      ]);
    });
  });
});
