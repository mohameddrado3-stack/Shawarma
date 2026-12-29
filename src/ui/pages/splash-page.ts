export function splashPage(): string {
  return '<main class="splash-screen clean-splash" aria-label="شاورما">' +
    '<div class="splash-orbit splash-orbit-one" aria-hidden="true"></div><div class="splash-orbit splash-orbit-two" aria-hidden="true"></div>' +
    '<div class="splash-emblem" aria-hidden="true"><svg viewBox="0 0 100 100"><path d="M50 5 88 27v46L50 95 12 73V27L50 5Z" fill="#F3C66B"/><path d="M50 20 75 34v32L50 80 25 66V34L50 20Z" fill="#182338"/><path d="m34 50 11 11 22-25" fill="none" stroke="#8BE0CB" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/></svg></div>' +
    '<p class="splash-kicker">خمس تجارب في مكان واحد</p><h1>شاورما</h1><p class="splash-caption">ارسم. ركّز. فكّر. واكتشف.</p><span class="splash-loader" aria-hidden="true"><i></i></span>' +
    '</main>';
}
