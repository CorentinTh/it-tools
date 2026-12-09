import nodemailer from 'nodemailer';
import type { SmtpTestRequest, SmtpTestResult } from '../src/tools/smtp-tester/smtp-tester.service.js';
import { validateRequest } from '../src/tools/smtp-tester/smtp-tester.service.js';

const STAGE_BY_CODE: Record<string, string> = {
  ECONNECTION: 'connect',
  ETIMEDOUT: 'connect',
  EDNS: 'connect',
  ESOCKET: 'connect',
  ETLS: 'TLS negotiation',
  EAUTH: 'authentication',
  ENOAUTH: 'authentication',
  EENVELOPE: 'sending',
  EMESSAGE: 'sending',
  EPROTOCOL: 'protocol',
};

function transportOptions(req: SmtpTestRequest) {
  const base = {
    host: req.server,
    port: req.port,
    auth: { user: req.username, pass: req.password },
    connectionTimeout: 20_000,
    greetingTimeout: 20_000,
    socketTimeout: 30_000,
  };

  switch (req.security) {
    case 'ssl': return { ...base, secure: true };
    case 'tls': return { ...base, secure: false, requireTLS: true };
    case 'none': return { ...base, secure: false, ignoreTLS: true };
    case 'tlswa': return { ...base, secure: false };
    case 'auto':
    default: return { ...base, secure: req.port === 465 };
  }
}

/** Collects nodemailer's own progress messages (no SMTP transcript, so no credentials). */
function createLogger(add: (line: string) => void, startedAt: number) {
  const write = (_meta: unknown, message: string, ...args: unknown[]) => {
    let i = 0;
    const text = String(message).replace(/%s/g, () => String(args[i++]));
    add(`[${((Date.now() - startedAt) / 1000).toFixed(2)}s] ${text}`);
  };
  const logger = { trace: () => {}, debug: () => {}, info: write, warn: write, error: write, fatal: write, child: () => logger };
  return logger;
}

function isConnectError(error: unknown) {
  const code = (error as { code?: string }).code;
  return code === 'ETIMEDOUT' || code === 'ECONNECTION';
}

/**
 * Connects, authenticates and optionally sends a test email. Never throws.
 * `onLog` is called with each log line as it happens, for streaming to the client.
 */
export async function runSmtpTest(input: unknown, onLog?: (line: string) => void): Promise<SmtpTestResult> {
  if (typeof input !== 'object' || !input) {
    return { success: false, message: 'Invalid request body.' };
  }
  // Coerce untrusted fields so a malformed body gets a validation message instead of a crash.
  const raw = input as Record<string, unknown>;
  const str = (value: unknown) => (typeof value === 'string' ? value : '');
  const req: SmtpTestRequest = {
    server: str(raw.server),
    port: Number(raw.port),
    security: str(raw.security) as SmtpTestRequest['security'],
    username: str(raw.username),
    password: str(raw.password),
    sendTestEmail: raw.sendTestEmail === true,
    sender: str(raw.sender),
    recipient: str(raw.recipient),
  };
  const errors = validateRequest(req);
  if (errors.length > 0) {
    return { success: false, message: errors.join(' ') };
  }

  const log: string[] = [];
  const add = (line: string) => {
    log.push(line);
    onLog?.(line);
  };
  const startedAt = Date.now();
  const attempt = async () => {
    // One connection does everything: sendMail connects and authenticates itself,
    // so we only call verify() when no email is requested.
    // Plain or opportunistic-TLS SMTP is intentional: users test servers in the mode they choose.
    const transporter = nodemailer.createTransport({ // NOSONAR
      ...transportOptions({ ...req, port: Number(req.port) }),
      logger: createLogger(add, startedAt),
    });
    try {
      if (!req.sendTestEmail) {
        await transporter.verify();
        return { success: true, message: 'Connection and authentication succeeded.', log };
      }

      const info = await transporter.sendMail({
        from: req.sender,
        to: req.recipient,
        subject: 'IT-Tools SMTP test',
        text: `This is a test email sent by the IT-Tools SMTP tester via ${req.server}:${req.port}.`,
      });

      if (info.rejected.length > 0) {
        return { success: false, message: `Server rejected: ${info.rejected.join(', ')}`, log };
      }
      add(`Server response: ${info.response}`);
      return { success: true, message: `Authenticated and test email accepted for ${req.recipient}.`, log };
    }
    finally {
      transporter.close();
    }
  };

  try {
    add(`Connecting to ${req.server}:${req.port} (${req.security})…`);
    try {
      return await attempt();
    }
    catch (error) {
      // A slow or dropped connect is often transient; try once more before reporting it.
      if (!isConnectError(error)) {
        throw error;
      }
      add(`Connect failed (${(error as Error).message}), retrying once…`);
      return await attempt();
    }
  }
  catch (error) {
    const err = error as Error & { code?: string; response?: string };
    const stage = (err.code && STAGE_BY_CODE[err.code]) ?? 'unknown stage';
    const message = `Failed during ${stage}: ${err.response ?? err.message}`;
    add(message);
    return { success: false, message, log };
  }
}
