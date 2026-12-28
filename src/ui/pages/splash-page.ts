export function splashPage(): string {
  return `<main class="splash-screen clean-splash" aria-label="شاورما">
    <div class="splash-emblem" aria-hidden="true">
      <svg viewBox="0 0 64 64">
        <rect x="7" y="7" width="21" height="21" rx="6" fill="#35b8ad"/>
        <rect x="36" y="7" width="21" height="21" rx="6" fill="#ee929b"/>
        <rect x="7" y="36" width="21" height="21" rx="6" fill="#a78de0"/>
        <rect x="36" y="36" width="21" height="21" rx="6" fill="#f0c16e"/>
      </svg>
    </div>
    <p class="splash-kicker">عالم ألعابك</p>
    <h1>شاورما</h1>
    <p class="splash-caption">أربع ألعاب مختلفة، في مكان واحد.</p>
    <span class="splash-loader" aria-hidden="true"><i></i></span>
  </main>`;
}
