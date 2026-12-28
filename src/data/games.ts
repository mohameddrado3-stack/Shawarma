export type GameId = 'art-studio' | 'ball-sort' | 'memory-garden' | 'arrow-puzzle';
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
    id: 'art-studio', order: 1, title: 'ارسمِي براحتك', subtitle: 'مساحتك وألوانك',
    description: 'استوديو رسم مستقل. ارسمي بحرية، احفظي شغلك، وارجعي كمّلي عليه وقت ما تحبي.',
    theme: 'theme-rose', stageLabel: 'رسم حر + 20 تحدي', plannedStages: 20,
    art: '<svg viewBox="0 0 120 120" aria-hidden="true"><path d="M22 80C12 56 30 22 59 18c29-4 51 17 46 43-4 21-22 26-36 21-10-4-17 5-25 13-8 7-17-3-22-15Z" fill="#f8a8c2"/><path d="m39 82 44-44 9 9-44 44-13 4Z" fill="#fff0cf"/><path d="m83 38 8-8 9 9-8 8Z" fill="#d7a45e"/><circle cx="37" cy="38" r="8" fill="#ffd7a4"/></svg>'
  },
  {
    id: 'ball-sort', order: 2, title: 'رتّبي الكرات', subtitle: 'كل لون في مكانه',
    description: 'انقلي الكرات بين الأنابيب، واجمعي كل لون لوحده من غير ما تتخطّي قواعد الحركة.',
    theme: 'theme-aqua', stageLabel: '100 مرحلة', plannedStages: 100,
    art: '<svg viewBox="0 0 120 120" aria-hidden="true"><g fill="none" stroke="#d5eff2" stroke-width="5"><rect x="20" y="20" width="30" height="82" rx="14"/><rect x="70" y="20" width="30" height="82" rx="14"/></g><g><circle cx="35" cy="83" r="11" fill="#f6a4bf"/><circle cx="35" cy="60" r="11" fill="#f6a4bf"/><circle cx="35" cy="37" r="11" fill="#f6a4bf"/><circle cx="85" cy="83" r="11" fill="#75d3ce"/><circle cx="85" cy="60" r="11" fill="#f4d18a"/><circle cx="85" cy="37" r="11" fill="#75d3ce"/></g></svg>'
  },
  {
    id: 'memory-garden', order: 3, title: 'حديقة الذاكرة', subtitle: 'دوري على كل زوج',
    description: 'اقلبي البطاقات، افتكري أماكن الصور، واجمعي كل زوج متطابق في الحديقة.',
    theme: 'theme-lilac', stageLabel: '30 مرحلة في 5 عوالم + تحديات إضافية', plannedStages: 30,
    art: '<svg viewBox="0 0 120 120" aria-hidden="true"><g transform="rotate(-10 42 58)"><rect x="17" y="22" width="48" height="70" rx="10" fill="#d9c8f1"/><path d="M41 40c-13-15-25 4 0 20 25-16 13-35 0-20Z" fill="#fff0cf"/></g><g transform="rotate(10 78 58)"><rect x="55" y="26" width="48" height="70" rx="10" fill="#f4c4d5"/><path d="M79 44c-13-15-25 4 0 20 25-16 13-35 0-20Z" fill="#fff"/></g></svg>'
  },
  {
    id: 'arrow-puzzle', order: 4, title: 'فكّي الأسهم', subtitle: 'طلّعي الطريق الصح',
    description: 'حلّي تشابك المسارات، واختاري السهم اللي يقدر يخرج من غير ما يصطدم بباقي الأسهم.',
    theme: 'theme-gold', stageLabel: '20 مرحلة', plannedStages: 20,
    art: '<svg viewBox="0 0 120 120" aria-hidden="true"><g fill="none" stroke-linecap="round" stroke-linejoin="round" stroke-width="9"><path d="M25 92V55Q25 35 45 35H84" stroke="#f5c77f"/><path d="m84 35-14-14m14 14-14 14" stroke="#f5c77f"/><path d="M94 91V76Q94 61 79 61H56" stroke="#ef9db8"/><path d="m56 61 13-13M56 61l13 13" stroke="#ef9db8"/></g></svg>'
  }
];