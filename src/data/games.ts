export type GameId = 'art-studio' | 'memory-garden' | 'code-breaker' | 'spot-difference' | 'word-scramble';

export interface GameInfo {
  id: GameId;
  title: string;
  subtitle: string;
  description: string;
  theme: string;
  art: string;
  stageLabel: string;
  plannedStages: number | null;
  order: number;
}

export const games: GameInfo[] = [
  {
    id: 'art-studio', order: 1, title: 'استوديو الرسم', subtitle: 'ارسم وجرّب ألوانك',
    description: 'مساحة رسم كاملة بأدوات وفرش وطبقات. ابدأ رسمة جديدة أو كمّل مشروع محفوظ.',
    theme: 'theme-art', stageLabel: 'رسم حر + 20 تحدي', plannedStages: 20,
    art: `<svg viewBox="0 0 160 160" aria-hidden="true">
      <defs><linearGradient id="art-board" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#FFE7B1"/><stop offset="1" stop-color="#D99D57"/></linearGradient><linearGradient id="art-brush" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#F7A58B"/><stop offset="1" stop-color="#D96C76"/></linearGradient><filter id="art-shadow" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur in="SourceAlpha" stdDeviation="5"/><feOffset dy="5"/><feComponentTransfer><feFuncA type="linear" slope=".28"/></feComponentTransfer><feMerge><feMergeNode/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs>
      <circle cx="80" cy="82" r="65" fill="#F3C66B" opacity=".08"/>
      <path d="M31 90c-8-31 14-61 46-65 29-4 53 13 53 39 0 17-13 29-31 29H82c-9 0-14 6-13 15 1 10-6 18-17 18-10 0-17-12-21-36Z" fill="url(#art-board)" stroke="#FFF0CF" stroke-width="3" filter="url(#art-shadow)"/>
      <circle cx="54" cy="63" r="8" fill="#80D9C5"/><circle cx="79" cy="52" r="8" fill="#F08D86"/><circle cx="103" cy="65" r="8" fill="#B3A0F0"/>
      <path d="m48 124 54-64 13 11-54 64-18 6Z" fill="url(#art-brush)" stroke="#F8D5C9" stroke-width="2" filter="url(#art-shadow)"/>
      <path d="m100 60 8-10 16 13-9 10Z" fill="#EAF2F6"/><path d="m44 135 17-6-13-12Z" fill="#E7AE55"/>
      <path d="M29 35 33 26l4 9 9 4-9 4-4 9-4-9-9-4Z" fill="#80D9C5"/>
    </svg>`
  },
  {
    id: 'memory-garden', order: 2, title: 'حديقة الذاكرة', subtitle: 'افتكر مكان كل كارت',
    description: 'اقلب الكروت واجمع الأزواج المتشابهة. العب بهدوء أو جرّب تحدي الوقت.',
    theme: 'theme-memory', stageLabel: 'لعب هادي + تحدي وقت', plannedStages: 10_000,
    art: `<svg viewBox="0 0 160 160" aria-hidden="true">
      <defs><linearGradient id="memory-card-a" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#B7F0DF"/><stop offset="1" stop-color="#55BDAA"/></linearGradient><linearGradient id="memory-card-b" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#D9CEFF"/><stop offset="1" stop-color="#9282D7"/></linearGradient><filter id="memory-shadow"><feGaussianBlur in="SourceAlpha" stdDeviation="4"/><feOffset dy="5"/><feComponentTransfer><feFuncA type="linear" slope=".3"/></feComponentTransfer><feMerge><feMergeNode/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs>
      <circle cx="80" cy="82" r="65" fill="#80D9C5" opacity=".07"/>
      <g filter="url(#memory-shadow)"><rect x="25" y="25" width="62" height="94" rx="14" fill="url(#memory-card-a)" stroke="#D7FFF2" stroke-width="3" transform="rotate(-10 56 72)"/><rect x="75" y="35" width="62" height="94" rx="14" fill="url(#memory-card-b)" stroke="#EEE8FF" stroke-width="3" transform="rotate(9 106 82)"/></g>
      <path d="M55 58c-14-16-29 5 0 25 29-20 14-41 0-25Z" fill="#FFF7E8" stroke="#F3C66B" stroke-width="2"/>
      <path d="M108 68c-14-16-29 5 0 25 29-20 14-41 0-25Z" fill="#FFF7E8" stroke="#F3C66B" stroke-width="2"/>
      <path d="m27 24 4-10 4 10 10 4-10 4-4 10-4-10-10-4Z" fill="#F3C66B"/><circle cx="130" cy="27" r="5" fill="#80D9C5"/><circle cx="31" cy="135" r="4" fill="#B3A0F0"/>
    </svg>`
  },
  {
    id: 'code-breaker', order: 3, title: 'شفرة الرموز', subtitle: 'فك الشفرة من التلميحات',
    description: 'رتّب الرموز في أماكنها الصح. كل محاولة هتقرّبك من الشفرة السرية.',
    theme: 'theme-code', stageLabel: '100 لغز استنتاج', plannedStages: 100,
    art: `<svg viewBox="0 0 160 160" aria-hidden="true">
      <defs><linearGradient id="code-panel" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#334967"/><stop offset="1" stop-color="#15253B"/></linearGradient><linearGradient id="code-gold" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#FFE8A7"/><stop offset="1" stop-color="#D99B50"/></linearGradient><filter id="code-shadow"><feGaussianBlur in="SourceAlpha" stdDeviation="5"/><feOffset dy="5"/><feComponentTransfer><feFuncA type="linear" slope=".35"/></feComponentTransfer><feMerge><feMergeNode/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs>
      <circle cx="80" cy="82" r="66" fill="#B3A0F0" opacity=".08"/>
      <rect x="21" y="25" width="118" height="112" rx="22" fill="url(#code-panel)" stroke="#7890AB" stroke-width="3" filter="url(#code-shadow)"/>
      <path d="M36 45h88" stroke="#7890AB" stroke-width="3" stroke-linecap="round" opacity=".55"/>
      <circle cx="80" cy="87" r="34" fill="#101B2D" stroke="url(#code-gold)" stroke-width="6"/>
      <circle cx="80" cy="87" r="23" fill="#243951" stroke="#8CA3BD" stroke-width="2"/>
      <path d="M80 58v12m0 34v12m-29-29h12m34 0h12m-49-20 9 9m24 24 9 9m0-42-9 9m-24 24-9 9" stroke="#F3C66B" stroke-width="4" stroke-linecap="round"/>
      <circle cx="80" cy="87" r="7" fill="#80D9C5"/>
      <circle cx="43" cy="45" r="7" fill="#F08D86"/><circle cx="65" cy="45" r="7" fill="#80D9C5"/><circle cx="87" cy="45" r="7" fill="#B3A0F0"/><circle cx="109" cy="45" r="7" fill="#F3C66B"/>
      <path d="m117 113 7 7 13-16" fill="none" stroke="#80D9C5" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>
    </svg>`
  },
  {
    id: 'spot-difference', order: 4, title: 'مين المختلف؟', subtitle: 'عينك هتلقط الفرق؟',
    description: 'صورتين شبه بعض، وفي بينهم اختلافات مستخبية. ركّز واكتشفهم كلهم.',
    theme: 'theme-spot', stageLabel: '60 لوحة ملاحظة', plannedStages: 60,
    art: `<svg viewBox="0 0 160 160" aria-hidden="true">
      <defs><linearGradient id="spot-left" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#FFE6AD"/><stop offset="1" stop-color="#DFB66D"/></linearGradient><linearGradient id="spot-right" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#B9F0E3"/><stop offset="1" stop-color="#64BBA8"/></linearGradient><filter id="spot-shadow"><feGaussianBlur in="SourceAlpha" stdDeviation="4"/><feOffset dy="4"/><feComponentTransfer><feFuncA type="linear" slope=".27"/></feComponentTransfer><feMerge><feMergeNode/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs>
      <circle cx="80" cy="82" r="66" fill="#F3C66B" opacity=".07"/>
      <g filter="url(#spot-shadow)"><rect x="16" y="35" width="58" height="83" rx="11" fill="url(#spot-left)" stroke="#FFF0CF" stroke-width="3"/><rect x="86" y="35" width="58" height="83" rx="11" fill="url(#spot-right)" stroke="#E4FFF8" stroke-width="3"/></g>
      <circle cx="45" cy="59" r="10" fill="#FFF4D6"/><circle cx="115" cy="59" r="10" fill="#FFF4D6"/>
      <path d="m20 106 15-22 11 13 8-10 16 19Z" fill="#758FAE"/><path d="m90 106 15-22 11 13 8-10 16 19Z" fill="#648D80"/>
      <path d="M33 82V72m-7 7h14M103 82V72m-7 7h14" stroke="#F08D86" stroke-width="3" stroke-linecap="round"/>
      <circle cx="120" cy="111" r="20" fill="#19283D" stroke="#F3C66B" stroke-width="5"/><path d="m135 126 13 13" stroke="#F3C66B" stroke-width="7" stroke-linecap="round"/>
      <circle cx="120" cy="111" r="7" fill="#80D9C5" opacity=".9"/>
    </svg>`
  },
  {
    id: 'word-scramble', order: 5, title: 'الكلمة المبعثرة', subtitle: 'رتّب الحروف واكتشف الكلمة',
    description: 'الحروف اتلخبطت! استخدم التلميح ورتّبها عشان توصل للكلمة الصح.',
    theme: 'theme-word', stageLabel: '100 لغز كلمات', plannedStages: 100,
    art: `<svg viewBox="0 0 160 160" aria-hidden="true">
      <defs><linearGradient id="word-tile-a" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#E3D8FF"/><stop offset="1" stop-color="#9380D7"/></linearGradient><linearGradient id="word-tile-b" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#FFE3A7"/><stop offset="1" stop-color="#D99D56"/></linearGradient><linearGradient id="word-tile-c" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#B8F0DF"/><stop offset="1" stop-color="#5FB9A4"/></linearGradient><filter id="word-shadow"><feGaussianBlur in="SourceAlpha" stdDeviation="4"/><feOffset dy="5"/><feComponentTransfer><feFuncA type="linear" slope=".3"/></feComponentTransfer><feMerge><feMergeNode/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs>
      <path d="M25 34c21-20 57-22 82-4" fill="none" stroke="#80D9C5" stroke-width="4" stroke-linecap="round" stroke-dasharray="3 8"/><path d="m101 20 10 10-13 3" fill="none" stroke="#80D9C5" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>
      <g filter="url(#word-shadow)" font-family="Tahoma,Arial,sans-serif" font-size="39" font-weight="900" text-anchor="middle">
        <g transform="rotate(-9 48 66)"><rect x="19" y="38" width="58" height="58" rx="13" fill="url(#word-tile-a)" stroke="#F2EFFF" stroke-width="2"/><text x="48" y="82" fill="#182338">ك</text></g>
        <g transform="rotate(8 111 64)"><rect x="83" y="35" width="55" height="58" rx="13" fill="url(#word-tile-b)" stroke="#FFF0CF" stroke-width="2"/><text x="110" y="79" fill="#182338">ل</text></g>
        <g transform="rotate(5 50 123)"><rect x="23" y="96" width="55" height="55" rx="13" fill="url(#word-tile-c)" stroke="#E4FFF8" stroke-width="2"/><text x="50" y="138" fill="#182338">م</text></g>
      </g>
      <path d="M94 119c15 10 29 7 39-3" fill="none" stroke="#F08D86" stroke-width="4" stroke-linecap="round"/><path d="m124 109 10 7-13 5" fill="none" stroke="#F08D86" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>
    </svg>`
  }
];
