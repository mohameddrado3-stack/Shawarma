import { afterEach, describe, expect, it } from 'vitest';
import { audio } from '../../src/core/audio-manager';
import { settingsPage } from '../../src/ui/pages/settings-page';

afterEach(() => {
  audio.resetSettings();
});

describe('Audio settings and controls', () => {
  it('clamps saved volume settings and restores the defaults', () => {
    audio.setMusicVolume(1.8);
    audio.setEffectsVolume(-0.4);
    audio.setMuted(true);
    expect(audio.getSettings()).toEqual({ musicVolume: 1, effectsVolume: 0, muted: true });

    expect(audio.resetSettings()).toEqual({ musicVolume: 0.48, effectsVolume: 0.78, muted: false });
  });

  it('renders test-sound and reset controls with accessible labels', () => {
    const markup = settingsPage();
    expect(markup).toContain('id="audio-preview"');
    expect(markup).toContain('id="audio-reset"');
    expect(markup).toContain('id="music-volume"');
    expect(markup).toContain('id="effects-volume"');
    expect(markup).toContain('aria-live="polite"');
  });
});
