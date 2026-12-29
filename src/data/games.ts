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
    art: '<svg viewBox="0 0 120 120" aria-hidden="true"><path d="M20 68C20 39 42 17 68 17c22 0 35 14 35 33 0 14-10 24-24 24H66c-7 0-11 4-11 10 0 8-6 14-15 14C28 98 20 86 20 68Z" fill="#F7A58B"/><path d="m35 86 47-48 11 11-47 48-17 5Z" fill="#F5D56D"/><path d="m82 38 8-8 12 12-8 8Z" fill="#E9EDF4"/><circle cx="40" cy="40" r="7" fill="#8BE0CB"/></svg>'
  },
  {
    id: 'memory-garden', order: 2, title: 'حديقة الذاكرة', subtitle: 'افتكر مكان كل كارت',
    description: 'اقلب الكروت واجمع الأزواج المتشابهة. العب بهدوء أو جرّب تحدي الوقت.',
    theme: 'theme-memory', stageLabel: 'لعب هادي + تحدي وقت', plannedStages: 10_000,
    art: '<svg viewBox="0 0 120 120" aria-hidden="true"><rect x="18" y="22" width="43" height="72" rx="12" fill="#8FCFC4" transform="rotate(-9 39 58)"/><rect x="59" y="25" width="43" height="72" rx="12" fill="#A99AEF" transform="rotate(9 80 61)"/><path d="M40 47c-12-13-22 4 0 18 22-14 12-31 0-18Z" fill="#fff"/><path d="M80 49c-12-13-22 4 0 18 22-14 12-31 0-18Z" fill="#fff"/></svg>'
  },
  {
    id: 'code-breaker', order: 3, title: 'شفرة الرموز', subtitle: 'فك الشفرة من التلميحات',
    description: 'رتّب الرموز في أماكنها الصح. كل محاولة هتقرّبك من الشفرة السرية.',
    theme: 'theme-code', stageLabel: '100 لغز استنتاج', plannedStages: 100,
    art: '<svg viewBox="0 0 120 120" aria-hidden="true"><rect x="16" y="22" width="88" height="76" rx="17" fill="#202D43"/><g fill="#F2C66D"><circle cx="39" cy="47" r="9"/><circle cx="65" cy="47" r="9"/></g><g fill="#77D9C5"><circle cx="39" cy="75" r="9"/><circle cx="65" cy="75" r="9"/></g><path d="M88 39v38m-8-8 8 8 8-8" stroke="#F7A58B" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" fill="none"/></svg>'
  },
  {
    id: 'spot-difference', order: 4, title: 'مين المختلف؟', subtitle: 'عينك هتلقط الفرق؟',
    description: 'صورتين شبه بعض، وفي بينهم اختلافات مستخبية. ركّز واكتشفهم كلهم.',
    theme: 'theme-spot', stageLabel: '60 لوحة ملاحظة', plannedStages: 60,
    art: '<svg viewBox="0 0 120 120" aria-hidden="true"><rect x="13" y="22" width="43" height="68" rx="9" fill="#F3C66B"/><rect x="64" y="22" width="43" height="68" rx="9" fill="#8FCFC4"/><path d="m22 74 12-17 9 11 6-8 5 14H22Zm51 0 12-17 9 11 6-8 5 14H73Z" fill="#fff" opacity=".9"/><circle cx="42" cy="40" r="7" fill="#F17F79"/><circle cx="93" cy="40" r="7" fill="#F17F79"/><path d="M57 35h6m-3-3v6" stroke="#24324A" stroke-width="3" stroke-linecap="round"/></svg>'
  },
  {
    id: 'word-scramble', order: 5, title: 'الكلمة المبعثرة', subtitle: 'رتّب الحروف واكتشف الكلمة',
    description: 'الحروف اتلخبطت! استخدم التلميح ورتّبها عشان توصل للكلمة الصح.',
    theme: 'theme-word', stageLabel: '100 لغز كلمات', plannedStages: 100,
    art: '<svg viewBox="0 0 120 120" aria-hidden="true"><g font-family="Tahoma,Arial" font-size="27" font-weight="800" text-anchor="middle"><rect x="13" y="20" width="40" height="40" rx="10" fill="#A99AEF"/><text x="33" y="49" fill="#fff">ك</text><rect x="67" y="20" width="40" height="40" rx="10" fill="#F7A58B"/><text x="87" y="49" fill="#fff">ل</text><rect x="13" y="70" width="40" height="40" rx="10" fill="#8FCFC4"/><text x="33" y="99" fill="#203047">م</text><rect x="67" y="70" width="40" height="40" rx="10" fill="#F3C66B"/><text x="87" y="99" fill="#203047">ة</text></g></svg>'
  }
];
