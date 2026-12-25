import cronstrue from 'cronstrue';
import { isValidCron } from 'cron-validator';

type CronstrueOptions = NonNullable<Parameters<typeof cronstrue.toString>[1]>;

export const cronAliases: Record<string, string> = {
  '@yearly': '0 0 1 1 *',
  '@annually': '0 0 1 1 *',
  '@monthly': '0 0 1 * *',
  '@weekly': '0 0 * * 0',
  '@daily': '0 0 * * *',
  '@midnight': '0 0 * * *',
  '@hourly': '0 * * * *',
};

export const rebootAlias = '@reboot';

export function normalizeCronExpression(expression: string): string {
  const trimmed = expression.trim();
  return cronAliases[trimmed.toLowerCase()] ?? trimmed;
}

export function isCronExpressionValid(expression: string): boolean {
  const trimmed = expression.trim();
  if (trimmed.toLowerCase() === rebootAlias) {
    return true;
  }

  return isValidCron(normalizeCronExpression(trimmed), { allowBlankDay: true, alias: true, seconds: true });
}

export function describeCronExpression(expression: string, options: CronstrueOptions): string {
  const trimmed = expression.trim();
  if (!isCronExpressionValid(trimmed)) {
    return ' ';
  }

  if (trimmed.toLowerCase() === rebootAlias) {
    return 'Run at startup';
  }

  return cronstrue.toString(normalizeCronExpression(trimmed), options);
}
