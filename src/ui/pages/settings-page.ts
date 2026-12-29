import { audio } from '../../core/audio-manager';

export function settingsPage(): string {
  const settings = audio.getSettings();
  const music = Math.round(settings.musicVolume * 100);
  const effects = Math.round(settings.effectsVolume * 100);
  return `<main class="subpage settings-page">
    <header class="subpage-header">
      <button class="icon-button home-button" data-go-home aria-label="الرئيسية">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m3 10 9-7 9 7v10a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1Z"/></svg>
      </button>
      <span class="eyebrow">شاورما / الإعدادات</span>
    </header>

    <section class="settings-card settings-card-main">
      <p class="eyebrow">ظبّطي التجربة براحتك</p>
      <h1>الإعدادات</h1>
      <p class="settings-note">تحكّمي في الموسيقى والمؤثرات، وكل اختيار بيتحفظ على جهازك.</p>
      <div class="settings-section-title"><span class="settings-section-icon" aria-hidden="true">
        <svg viewBox="0 0 24 24"><path d="M4 10v4h4l5 4V6l-5 4H4Zm12-1a5 5 0 0 1 0 6m2-9a9 9 0 0 1 0 12"/></svg>
      </span><span><strong>الصوت</strong><small>مستوى الموسيقى والمؤثرات</small></span></div>

      <label class="setting-row" for="music-volume">
        <span><strong>الموسيقى</strong><small>الألحان اللي بتشتغل في الخلفية</small></span>
        <output id="music-output" for="music-volume" aria-live="polite">${music}%</output>
      </label>
      <input class="volume-slider" id="music-volume" type="range" min="0" max="100" step="1" value="${music}" aria-label="مستوى الموسيقى">

      <label class="setting-row" for="effects-volume">
        <span><strong>المؤثرات</strong><small>النقرات والتنبيهات ونجاح المراحل</small></span>
        <output id="effects-output" for="effects-volume" aria-live="polite">${effects}%</output>
      </label>
      <input class="volume-slider" id="effects-volume" type="range" min="0" max="100" step="1" value="${effects}" aria-label="مستوى المؤثرات">

      <div class="settings-actions">
        <button type="button" class="secondary-button" id="audio-preview">جرّبي صوت المؤثرات</button>
        <button type="button" class="secondary-button" id="audio-reset">استعادة الصوت الافتراضي</button>
      </div>
      <p class="settings-feedback" id="settings-feedback" role="status" aria-live="polite"></p>

      <button class="mute-button ${settings.muted ? 'is-muted' : ''}" id="mute-toggle" aria-pressed="${settings.muted}">
        ${settings.muted ? 'تشغيل الصوت' : 'كتم كل الأصوات'}
      </button>
    </section>

    <section class="settings-card settings-card-info">
      <div class="offline-badge">
        <span class="status-dot" aria-hidden="true"></span>
        <span><strong>شاورما شغّالة أوفلاين</strong><small>الألعاب والتقدم وبياناتك محفوظة على نفس الجهاز.</small></span>
      </div>
      <div class="settings-divider"></div>
      <div class="settings-meta"><span>الإصدار</span><b>0.2.0 · نسخة تجريبية</b></div>
      <p class="settings-footnote">الموسيقى والمؤثرات بتتولد محليًا، ومفيش اتصال مطلوب أثناء اللعب.</p>
    </section>
  </main>`;
}
