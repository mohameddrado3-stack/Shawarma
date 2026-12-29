export function splashPage(): string {
  return '<main class="splash-screen clean-splash" aria-label="شاورما">' +
    '<div class="splash-orbit splash-orbit-one" aria-hidden="true"></div><div class="splash-orbit splash-orbit-two" aria-hidden="true"></div>' +
    '<div class="splash-emblem" aria-hidden="true"><svg viewBox="0 0 100 100">' +
      '<defs><linearGradient id="splash-moon" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#FFE7AE"/><stop offset="1" stop-color="#D99D57"/></linearGradient></defs>' +
      '<ellipse cx="50" cy="50" rx="34" ry="45" fill="none" stroke="#80D9C5" stroke-opacity=".65" stroke-width="2" transform="rotate(28 50 50)"/>' +
      '<circle cx="44" cy="51" r="24" fill="url(#splash-moon)"/><circle cx="56" cy="41" r="22" fill="#1A2A40"/>' +
      '<path d="m69 11 5 13 13 5-13 5-5 13-5-13-13-5 13-5Z" fill="#F3C66B"/>' +
      '<circle cx="20" cy="77" r="3" fill="#80D9C5"/><circle cx="80" cy="75" r="2.5" fill="#F08D86"/>' +
    '</svg></div>' +
    '<p class="splash-kicker">خمس تجارب في مكان واحد</p><h1>شاورما</h1><p class="splash-caption">ارسم. ركّز. فكّر. واكتشف.</p><span class="splash-loader" aria-hidden="true"><i></i></span>' +
    '</main>';
}
