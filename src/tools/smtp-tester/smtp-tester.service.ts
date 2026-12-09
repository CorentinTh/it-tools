export type SmtpSecurity = 'auto' | 'none' | 'ssl' | 'tls' | 'tlswa';

export interface SmtpTestRequest {
  server: string
  port: number
  security: SmtpSecurity
  username: string
  password: string
  sendTestEmail: boolean
  sender?: string
  recipient?: string
}

export interface SmtpTestResult {
  success: boolean
  message: string
  /** Optional step-by-step log returned by the backend (connect, TLS, auth, send). */
  log?: string[]
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function isValidEmail(value: string): boolean {
  return EMAIL_REGEX.test(value.trim());
}

/** Default port for each security mode, used to pre-fill the port field. */
export const defaultPorts: Record<SmtpSecurity, number> = {
  auto: 587,
  none: 25,
  ssl: 465,
  tls: 587,
  tlswa: 587,
};

/** Returns a list of human-readable problems, empty if the request is valid. */
export function validateRequest(req: SmtpTestRequest): string[] {
  const errors: string[] = [];

  if (!req.server.trim()) {
    errors.push('Server is required.');
  }
  if (!Number.isInteger(req.port) || req.port < 1 || req.port > 65535) {
    errors.push('Port must be a number between 1 and 65535.');
  }
  if (!req.username.trim()) {
    errors.push('Username is required.');
  }
  if (!req.password) {
    errors.push('Password is required.');
  }
  if (req.sendTestEmail) {
    if (!req.sender || !isValidEmail(req.sender)) {
      errors.push('Sender must be a valid email address.');
    }
    if (!req.recipient || !isValidEmail(req.recipient)) {
      errors.push('Recipient must be a valid email address.');
    }
  }

  return errors;
}

/**
 * Asks the backend to open an SMTP connection with the given settings,
 * authenticate, and optionally send a test email.
 * A browser cannot speak SMTP directly, so this has to go through a server.
 * The backend streams NDJSON: {type:'log', line} per step, then {type:'result', ...}.
 * `onLog` receives each log line as soon as it arrives.
 */
export async function testConnection(
  req: SmtpTestRequest,
  {
    // VITE_SMTP_TEST_ENDPOINT lets a static build (e.g. Docker) use an API hosted elsewhere.
    endpoint = import.meta.env.VITE_SMTP_TEST_ENDPOINT || '/api/smtp-test',
    timeoutMs = 120_000,
    onLog,
  }: { endpoint?: string; timeoutMs?: number; onLog?: (line: string) => void } = {},
): Promise<SmtpTestResult> {
  const errors = validateRequest(req);
  if (errors.length > 0) {
    return { success: false, message: errors.join(' ') };
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  const log: string[] = [];

  try {
    const response = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        ...req,
        server: req.server.trim(),
        username: req.username.trim(),
        sender: req.sendTestEmail ? req.sender?.trim() : undefined,
        recipient: req.sendTestEmail ? req.recipient?.trim() : undefined,
      }),
      signal: controller.signal,
    });

    if (!response.ok || !response.body) {
      let body: Partial<SmtpTestResult> | undefined;
      try {
        body = await response.json();
      }
      catch {
        body = undefined;
      }
      return { success: false, message: body?.message ?? `Server returned ${response.status} ${response.statusText}` };
    }

    const reader = response.body.pipeThrough(new TextDecoderStream()).getReader();
    let buffered = '';
    let result: SmtpTestResult | undefined;

    const handleLine = (raw: string) => {
      if (!raw.trim()) {
        return;
      }
      const event = JSON.parse(raw) as ({ type: 'log'; line: string } | ({ type: 'result' } & SmtpTestResult));
      if (event.type === 'log') {
        log.push(event.line);
        onLog?.(event.line);
      }
      else {
        result = { success: Boolean(event.success), message: event.message, log };
      }
    };

    while (true) {
      const { done, value } = await reader.read();
      if (done) {
        break;
      }
      buffered += value;
      let newline = buffered.indexOf('\n');
      while (newline >= 0) {
        handleLine(buffered.slice(0, newline));
        buffered = buffered.slice(newline + 1);
        newline = buffered.indexOf('\n');
      }
    }
    handleLine(buffered);

    return result ?? { success: false, message: 'The server closed the connection before reporting a result.', log };
  }
  catch (error) {
    if (error instanceof DOMException && error.name === 'AbortError') {
      return { success: false, message: `Timed out after ${timeoutMs / 1000}s waiting for the server.`, log };
    }
    return { success: false, message: `Request failed: ${(error as Error).message}`, log };
  }
  finally {
    clearTimeout(timer);
  }
}
