import type { IncomingMessage, ServerResponse } from 'node:http';
import process from 'node:process';
import { runSmtpTest } from '../server/smtp-test.js';

// Vercel Node function serving POST /api/smtp-test.
// Set ALLOWED_ORIGIN (comma-separated) to let other sites, e.g. a Docker-hosted copy, call this endpoint.
function applyCors(req: IncomingMessage, res: ServerResponse) {
  const allowed = (process.env.ALLOWED_ORIGIN ?? '').split(',').map(o => o.trim()).filter(Boolean);
  const origin = req.headers.origin;
  if (origin && (allowed.includes('*') || allowed.includes(origin))) {
    res.setHeader('Access-Control-Allow-Origin', origin);
    res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
    res.setHeader('Vary', 'Origin');
  }
}

export default async function handler(req: IncomingMessage & { body?: unknown }, res: ServerResponse) {
  applyCors(req, res);
  if (req.method === 'OPTIONS') {
    res.statusCode = 204;
    res.end();
    return;
  }
  if (req.method !== 'POST') {
    res.setHeader('Content-Type', 'application/json');
    res.statusCode = 405;
    res.end(JSON.stringify({ success: false, message: 'Method not allowed' }));
    return;
  }
  // NDJSON stream: one {type:'log'} line per step, then a final {type:'result'} line.
  res.setHeader('Content-Type', 'application/x-ndjson');
  res.setHeader('Cache-Control', 'no-cache');
  const send = (obj: object) => res.write(`${JSON.stringify(obj)}\n`);
  const result = await runSmtpTest(req.body, line => send({ type: 'log', line }));
  send({ type: 'result', ...result });
  res.end();
}
