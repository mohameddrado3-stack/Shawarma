export function splashPage(): string {
  const assetBase = import.meta.env.BASE_URL;
  return '<main class="splash-screen winter-splash" aria-label="شاورما">' +
    '<div class="splash-winter-world" aria-hidden="true"><img src="' + assetBase + 'assets/images/winter-world.svg" alt=""></div>' +
    '<div class="splash-winter-shade" aria-hidden="true"></div>' +
    '<div class="winter-splash-content">' +
      '<div class="splash-emblem" aria-hidden="true"><svg viewBox="0 0 64 64"><path d="M32 5v54M8.6 18.5l46.8 27M8.6 45.5l46.8-27M32 5l-7 7m7-7 7 7M32 59l-7-7m7 7 7-7"/></svg></div>' +
      '<p class="splash-kicker">ليلة رأس السنة · 2027</p>' +
      '<h1>شاورما</h1>' +
      '<p class="splash-caption">قرية دافية، ومملكة جليدية<br>وأربع ألعاب مستنياكي</p>' +
      '<div class="splash-loader"><i></i></div>' +
    '</div>' +
  '</main>';
}