export interface GuideArticle {
  slug: string;
  title: string;
  description: string;
  updated: string;
  toolPath: string;
  sections: { heading: string; body: string }[];
}

export const guides: GuideArticle[] = [
  {
    slug: 'format-validate-json',
    title: 'How to format and validate JSON',
    description: 'A practical guide to reading, formatting, and fixing JSON API responses.',
    updated: '2026-12-09',
    toolPath: '/json-prettify',
    sections: [
      {
        heading: 'What valid JSON looks like',
        body: 'JSON uses double-quoted keys and strings. Trailing commas, comments, and single quotes are common causes of invalid JSON.',
      },
      {
        heading: 'A safe workflow',
        body: 'Paste a representative response into the formatter, inspect the error, fix the smallest issue, and format again. Keep secrets out of shared examples.',
      },
    ],
  },
  {
    slug: 'base64-encoding-vs-encryption',
    title: 'Base64 encoding vs encryption',
    description: 'Understand what Base64 does, what it does not protect, and when to use it.',
    updated: '2026-12-09',
    toolPath: '/base64-string-converter',
    sections: [
      {
        heading: 'Base64 is an encoding',
        body: 'Base64 converts bytes into printable characters. It is reversible and provides no confidentiality.',
      },
      {
        heading: 'Do not use it as security',
        body: 'Anyone who receives a Base64 value can decode it. Use TLS and authenticated encryption when data must remain confidential.',
      },
    ],
  },
  {
    slug: 'decode-jwt-safely',
    title: 'How to decode a JWT safely',
    description: 'Inspect JWT claims without confusing decoding with signature verification.',
    updated: '2026-12-09',
    toolPath: '/jwt-parser',
    sections: [
      {
        heading: 'Decode is not verify',
        body: 'A JWT payload is usually Base64URL encoded, so it can be read by anyone holding the token. Decoding does not prove that it was issued by a trusted service.',
      },
      {
        heading: 'What the server must check',
        body: 'Validate the signature, algorithm, issuer, audience, expiration, and application-specific requirements on the server.',
      },
    ],
  },
  {
    slug: 'unix-timestamp-seconds-milliseconds',
    title: 'Unix timestamp: seconds vs milliseconds',
    description: 'Identify Unix timestamp units and convert them without timezone mistakes.',
    updated: '2026-12-09',
    toolPath: '/date-converter',
    sections: [
      {
        heading: 'The unit difference',
        body: 'Current timestamps are commonly 10 digits in seconds or 13 digits in milliseconds. Follow the API contract rather than guessing.',
      },
      {
        heading: 'Timezone is separate',
        body: 'A timestamp identifies an instant. Displaying it in UTC or local time changes the presentation, not the instant.',
      },
    ],
  },
  {
    slug: 'how-totp-authentication-works',
    title: 'How TOTP authentication works',
    description: 'A concise explanation of time-based one-time passwords and safe testing practices.',
    updated: '2026-12-09',
    toolPath: '/otp-generator',
    sections: [
      {
        heading: 'What TOTP combines',
        body: 'TOTP combines a shared secret with the current time window to produce a short-lived code. The server and authenticator must agree on the secret and time step.',
      },
      {
        heading: 'Recovery matters',
        body: 'Production systems should provide recovery codes, clock tolerance, rate limiting, and a secure replacement process.',
      },
    ],
  },
];
