import { describe, expect, it } from 'vitest';
import {
  cronAliases,
  describeCronExpression,
  isCronExpressionValid,
  normalizeCronExpression,
} from './crontab-generator.service';

const cronstrueConfig = {
  verbose: true,
  dayOfWeekStartIndexZero: true,
  use24HourTimeFormat: true,
  throwExceptionOnParseError: true,
};

describe('crontab-generator', () => {
  describe('normalizeCronExpression', () => {
    it.each([
      ['@yearly', '0 0 1 1 *'],
      ['@annually', '0 0 1 1 *'],
      ['@monthly', '0 0 1 * *'],
      ['@weekly', '0 0 * * 0'],
      ['@daily', '0 0 * * *'],
      ['@midnight', '0 0 * * *'],
      ['@hourly', '0 * * * *'],
    ])('maps %s to its five-field expression', (alias, expected) => {
      expect(normalizeCronExpression(alias)).toBe(expected);
      expect(normalizeCronExpression(` ${alias.toUpperCase()} `)).toBe(expected);
    });

    it('leaves regular expressions unchanged', () => {
      expect(normalizeCronExpression('*/10 * * * *')).toBe('*/10 * * * *');
    });
  });

  describe('isCronExpressionValid', () => {
    it.each([...Object.keys(cronAliases), '@reboot'])('accepts the %s shortcut', (alias) => {
      expect(isCronExpressionValid(alias)).toBe(true);
    });

    it('still validates regular cron expressions', () => {
      expect(isCronExpressionValid('*/10 * * * *')).toBe(true);
      expect(isCronExpressionValid('not a cron')).toBe(false);
      expect(isCronExpressionValid('')).toBe(false);
    });
  });

  describe('describeCronExpression', () => {
    it('describes shortcuts using their equivalent schedule', () => {
      expect(describeCronExpression('@daily', cronstrueConfig)).toBe(
        describeCronExpression('0 0 * * *', cronstrueConfig),
      );
    });

    it('describes @reboot as running at startup', () => {
      expect(describeCronExpression('@reboot', cronstrueConfig)).toBe('Run at startup');
    });

    it('returns a blank description for invalid expressions', () => {
      expect(describeCronExpression('not a cron', cronstrueConfig)).toBe(' ');
    });
  });
});
