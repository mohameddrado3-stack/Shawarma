import { describe, expect, it } from 'vitest';
import { t } from '../../src/core/i18n';

describe('Arabic Egyptian translations', () => {
  it('provides the application name and welcome message', () => {
    expect(t('app.name')).toBe('شاورما');
    expect(t('game.welcome')).toContain('نورتي شاورما');
  });
});