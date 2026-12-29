import type { GameId } from '../../data/games';
import { GAME_STAGE_LIMITS } from '../../data/game-limits';
import { progress } from '../../core/progress-manager';
import { audio } from '../../core/audio-manager';

export type BrainGameId = Extract<GameId, 'code-breaker' | 'spot-difference' | 'word-scramble'>;
export interface BrainGameCallbacks {
  onHome(): void;
  onStages(): void;
  onNext(stage: number): void;
  onComplete(stage: number, stars: number): void;
}

const CODE_COLORS = ['#F06F68', '#F2C45D', '#62C5A7', '#65A9E8', '#A98BE8', '#F09BC3', '#5A657A', '#E7E8EA'];
const CODE_COLOR_NAMES = ['أحمر', 'أصفر', 'أخضر', 'أزرق', 'موف', 'وردي', 'كحلي', 'فضي'];

function seededRandom(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6D2B79F5) >>> 0;
    let value = state;
    value = Math.imul(value ^ (value >>> 15), value | 1);
    value ^= value + Math.imul(value ^ (value >>> 7), value | 61);
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  };
}

function shuffle<T>(items: T[], random: () => number): T[] {
  const output = [...items];
  for (let i = output.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [output[i], output[j]] = [output[j]!, output[i]!];
  }
  return output;
}

export interface CodeBreakerLevel {
  stage: number;
  slots: number;
  palette: number;
  maxAttempts: number;
  secret: number[];
}

export function createCodeBreakerLevel(stage: number): CodeBreakerLevel {
  if (!Number.isSafeInteger(stage) || stage < 1 || stage > GAME_STAGE_LIMITS['code-breaker']) {
    throw new RangeError('رقم مرحلة الشفرة خارج الحدود.');
  }
  const slots = Math.min(6, 4 + Math.floor((stage - 1) / 35));
  const palette = Math.min(8, 6 + Math.floor((stage - 1) / 35));
  const secret = shuffle(Array.from({ length: palette }, (_, index) => index), seededRandom(stage * 7919 + 401)).slice(0, slots);
  return { stage, slots, palette, maxAttempts: 10, secret };
}

export function scoreCodeGuess(secret: readonly number[], guess: readonly number[]): { exact: number; misplaced: number } {
  if (secret.length !== guess.length || guess.some(value => !Number.isInteger(value) || value < 0)) {
    throw new RangeError('المحاولة لازم تحتوي على رمز لكل خانة.');
  }
  let exact = 0;
  const remainingSecret = new Map<number, number>();
  const remainingGuess = new Map<number, number>();
  for (let i = 0; i < secret.length; i++) {
    if (secret[i] === guess[i]) exact++;
    else {
      const secretColor = secret[i]!;
      const guessColor = guess[i]!;
      remainingSecret.set(secretColor, (remainingSecret.get(secretColor) ?? 0) + 1);
      remainingGuess.set(guessColor, (remainingGuess.get(guessColor) ?? 0) + 1);
    }
  }
  let misplaced = 0;
  for (const [color, count] of remainingGuess) misplaced += Math.min(count, remainingSecret.get(color) ?? 0);
  return { exact, misplaced };
}

export interface SpotDifferenceLevel {
  stage: number;
  theme: number;
  palette: number;
  differentObjects: number[];
  variations: number[];
}

export function createSpotDifferenceLevel(stage: number): SpotDifferenceLevel {
  if (!Number.isSafeInteger(stage) || stage < 1 || stage > GAME_STAGE_LIMITS['spot-difference']) {
    throw new RangeError('رقم مرحلة الاختلافات خارج الحدود.');
  }
  const unchangedObject = (stage - 1) % 6;
  return {
    stage,
    theme: (stage - 1) % 6,
    palette: Math.floor((stage - 1) / 6) % 10,
    differentObjects: Array.from({ length: 6 }, (_, index) => index).filter(index => index !== unchangedObject),
    variations: Array.from({ length: 6 }, (_, index) => (stage + index) % 5)
  };
}

export function validateSpotDifferenceLevel(level: SpotDifferenceLevel): string[] {
  const errors: string[] = [];
  if (!Number.isSafeInteger(level.stage) || level.stage < 1 || level.stage > GAME_STAGE_LIMITS['spot-difference']) errors.push('رقم المرحلة غير صحيح.');
  if (level.differentObjects.length !== 5 || new Set(level.differentObjects).size !== 5 || level.differentObjects.some(n => n < 0 || n > 5)) errors.push('لازم يبقى فيه 5 اختلافات مميزة.');
  if (level.variations.length !== 6 || level.variations.some(n => !Number.isInteger(n) || n < 0 || n > 4)) errors.push('نوع اختلاف غير معروف.');
  return errors;
}

export function isSpotDifferenceTarget(level: SpotDifferenceLevel, objectIndex: number): boolean {
  return level.differentObjects.includes(objectIndex);
}

const WORDS: Array<{ word: string; hint: string; group: string }> = [
  { word: 'قلم', hint: 'بنكتب ونرسم بيه.', group: 'أدوات' },
  { word: 'كتاب', hint: 'صفحات فيها حكايات أو معلومات.', group: 'معرفة' },
  { word: 'مدرسة', hint: 'مكان بنتعلم فيه.', group: 'أماكن' },
  { word: 'شباك', hint: 'فتحة في الحيطة بتدخل النور والهوا.', group: 'البيت' },
  { word: 'كرسي', hint: 'بنقعد عليه.', group: 'البيت' },
  { word: 'مدينة', hint: 'مكان كبير فيه شوارع ومباني.', group: 'أماكن' },
  { word: 'حديقة', hint: 'مكان فيه زرع وأشجار.', group: 'أماكن' },
  { word: 'سيارة', hint: 'وسيلة مواصلات بأربع عجلات غالبًا.', group: 'مواصلات' },
  { word: 'قطار', hint: 'مواصلات بتمشي على قضبان.', group: 'مواصلات' },
  { word: 'طائرة', hint: 'بتسافر بيها في الجو.', group: 'مواصلات' },
  { word: 'هاتف', hint: 'بنتكلم ونتواصل بيه.', group: 'أجهزة' },
  { word: 'شاشة', hint: 'بتعرض صور وفيديوهات.', group: 'أجهزة' },
  { word: 'لوحة', hint: 'ممكن تكون مرسومة أو مكتوب عليها.', group: 'فن' },
  { word: 'مفتاح', hint: 'بيفتح الباب أو القفل.', group: 'البيت' },
  { word: 'حقيبة', hint: 'بنحط فيها حاجاتنا ونشيلها.', group: 'أدوات' },
  { word: 'ساعة', hint: 'بتقولنا الوقت.', group: 'أدوات' },
  { word: 'نافذة', hint: 'اسم تاني للشباك.', group: 'البيت' },
  { word: 'مطبخ', hint: 'مكان تجهيز الأكل.', group: 'البيت' },
  { word: 'مطر', hint: 'مياه بتنزل من السحاب.', group: 'طبيعة' },
  { word: 'شمس', hint: 'مصدر النور والدفا في النهار.', group: 'طبيعة' },
  { word: 'قمر', hint: 'بنقدر نشوفه في السما بالليل.', group: 'طبيعة' },
  { word: 'نجمة', hint: 'جسم منور بنشوفه في السما.', group: 'طبيعة' },
  { word: 'بحر', hint: 'مساحة كبيرة من المياه المالحة.', group: 'طبيعة' },
  { word: 'نهر', hint: 'مياه عذبة بتجري بين ضفتين.', group: 'طبيعة' },
  { word: 'جبل', hint: 'ارتفاع كبير من الصخور والأرض.', group: 'طبيعة' },
  { word: 'شجرة', hint: 'لها جذع وفروع وأوراق.', group: 'طبيعة' },
  { word: 'زهرة', hint: 'جزء ملون وجميل من النبات.', group: 'طبيعة' },
  { word: 'عصفور', hint: 'كائن صغير بيطير.', group: 'حيوانات' },
  { word: 'فراشة', hint: 'حشرة بجناحين ملونين.', group: 'حيوانات' },
  { word: 'سلحفاة', hint: 'حيوان له صدفة.', group: 'حيوانات' },
  { word: 'سمكة', hint: 'حيوان بيعيش في المياه.', group: 'حيوانات' },
  { word: 'حصان', hint: 'حيوان سريع بنركبه أحيانًا.', group: 'حيوانات' },
  { word: 'أرنب', hint: 'حيوان له ودان طويلة.', group: 'حيوانات' },
  { word: 'تفاحة', hint: 'فاكهة ممكن تكون حمرا أو خضرا.', group: 'أكل' },
  { word: 'موزة', hint: 'فاكهة طويلة وقشرتها صفرا.', group: 'أكل' },
  { word: 'برتقالة', hint: 'فاكهة حمضية لونها برتقالي.', group: 'أكل' },
  { word: 'فراولة', hint: 'فاكهة حمرا وبها نقط صغيرة.', group: 'أكل' },
  { word: 'بطاطس', hint: 'خضار بنعمل منه محشي ومقلي.', group: 'أكل' },
  { word: 'طماطم', hint: 'خضار أحمر بنستخدمه في السلطة.', group: 'أكل' },
  { word: 'جزر', hint: 'خضار برتقالي ومقرمش.', group: 'أكل' },
  { word: 'خيار', hint: 'خضار أخضر بنحطه في السلطة.', group: 'أكل' },
  { word: 'خبز', hint: 'أساسي على سفرة الأكل.', group: 'أكل' },
  { word: 'جبنة', hint: 'منتج ألبان ليه أنواع كتير.', group: 'أكل' },
  { word: 'عسل', hint: 'حلو وبيصنعه النحل.', group: 'أكل' },
  { word: 'قهوة', hint: 'مشروب مشهور بطعمه القوي.', group: 'مشروبات' },
  { word: 'شاي', hint: 'مشروب بيتعمل من أوراق مجففة.', group: 'مشروبات' },
  { word: 'عصير', hint: 'مشروب بيتعمل من الفاكهة.', group: 'مشروبات' },
  { word: 'فطيرة', hint: 'مخبوزات ممكن تكون حلوة أو حادقة.', group: 'أكل' },
  { word: 'حلوى', hint: 'أكل طعمه مسكر.', group: 'أكل' },
  { word: 'بسكويت', hint: 'مخبوز خفيف ومقرمش.', group: 'أكل' },
  { word: 'حاسوب', hint: 'جهاز بنستخدمه في الشغل والبرمجة.', group: 'تقنية' },
  { word: 'لوحةمفاتيح', hint: 'بندخل بيها الحروف والأوامر.', group: 'تقنية' },
  { word: 'فأرة', hint: 'أداة بتحرك المؤشر على الكمبيوتر.', group: 'تقنية' },
  { word: 'برمجة', hint: 'كتابة تعليمات للكمبيوتر.', group: 'تقنية' },
  { word: 'موقع', hint: 'صفحة أو مجموعة صفحات على الإنترنت.', group: 'تقنية' },
  { word: 'شبكة', hint: 'أجهزة متصلة ببعضها.', group: 'تقنية' },
  { word: 'روبوت', hint: 'آلة ممكن تنفذ مهام تلقائيًا.', group: 'تقنية' },
  { word: 'كاميرا', hint: 'بنصور بيها الصور والفيديو.', group: 'أجهزة' },
  { word: 'سماعة', hint: 'بنسمع منها الصوت.', group: 'أجهزة' },
  { word: 'بطارية', hint: 'بتخزن طاقة لتشغيل الأجهزة.', group: 'أجهزة' },
  { word: 'مصباح', hint: 'بينور المكان.', group: 'البيت' },
  { word: 'مرآة', hint: 'بنشوف انعكاسنا فيها.', group: 'البيت' },
  { word: 'وسادة', hint: 'بنحط راسنا عليها وقت النوم.', group: 'البيت' },
  { word: 'بطانية', hint: 'بتدفينا وقت البرد.', group: 'البيت' },
  { word: 'ثلاجة', hint: 'بتحافظ على الأكل بارد.', group: 'البيت' },
  { word: 'غسالة', hint: 'بتنضف الهدوم.', group: 'البيت' },
  { word: 'مطرقة', hint: 'أداة بنستخدمها مع المسامير.', group: 'أدوات' },
  { word: 'مقص', hint: 'أداة لقص الورق والقماش.', group: 'أدوات' },
  { word: 'مسطرة', hint: 'بنقيس بيها وبنرسم خطوط مستقيمة.', group: 'أدوات' },
  { word: 'دفتر', hint: 'بنكتب فيه الملاحظات.', group: 'أدوات' },
  { word: 'حذاء', hint: 'بنلبسه في الرجل.', group: 'ملابس' },
  { word: 'قميص', hint: 'قطعة ملابس للجزء العلوي.', group: 'ملابس' },
  { word: 'قبعة', hint: 'غطاء للرأس.', group: 'ملابس' },
  { word: 'معطف', hint: 'ملابس تقيلة للجو البارد.', group: 'ملابس' },
  { word: 'حزام', hint: 'بيثبت البنطلون حوالين الوسط.', group: 'ملابس' },
  { word: 'مكتبة', hint: 'مكان فيه كتب كتير.', group: 'أماكن' },
  { word: 'مستشفى', hint: 'مكان الرعاية والعلاج.', group: 'أماكن' },
  { word: 'مطار', hint: 'منه بتسافر الطيارات.', group: 'أماكن' },
  { word: 'محطة', hint: 'مكان انتظار وسائل المواصلات.', group: 'أماكن' },
  { word: 'شارع', hint: 'طريق بين المباني.', group: 'أماكن' },
  { word: 'ميدان', hint: 'مساحة واسعة بتتقاطع عندها شوارع.', group: 'أماكن' },
  { word: 'مسرح', hint: 'مكان للعروض والتمثيل.', group: 'فن' },
  { word: 'موسيقى', hint: 'أصوات منظمة بنسمعها.', group: 'فن' },
  { word: 'رسمة', hint: 'عمل فني معمول بالألوان أو الخطوط.', group: 'فن' },
  { word: 'فرشاة', hint: 'أداة للرسم أو التلوين.', group: 'فن' },
  { word: 'ألوان', hint: 'بنستخدمها في الرسم والتصميم.', group: 'فن' },
  { word: 'قصة', hint: 'حكاية ليها أحداث وشخصيات.', group: 'معرفة' },
  { word: 'سؤال', hint: 'جملة بنطلب بيها معلومة.', group: 'معرفة' },
  { word: 'إجابة', hint: 'رد على سؤال.', group: 'معرفة' },
  { word: 'فكرة', hint: 'خاطر أو اقتراح جديد.', group: 'معرفة' },
  { word: 'ذاكرة', hint: 'قدرتنا على تذكر المعلومات.', group: 'معرفة' },
  { word: 'تركيز', hint: 'توجيه الانتباه لحاجة واحدة.', group: 'معرفة' },
  { word: 'مغامرة', hint: 'تجربة فيها اكتشاف وتحدي.', group: 'معرفة' },
  { word: 'صداقة', hint: 'علاقة بين ناس بيقدروا بعض.', group: 'علاقات' },
  { word: 'ابتسامة', hint: 'تعبير لطيف بيظهر على الوش.', group: 'مشاعر' },
  { word: 'تفكير', hint: 'استخدام العقل لفهم حاجة أو حل مشكلة.', group: 'معرفة' },
  { word: 'نجاح', hint: 'الوصول لهدف بعد مجهود.', group: 'معرفة' },
  { word: 'مجهر', hint: 'أداة بتكبّر الأشياء الصغيرة عشان نشوف تفاصيلها.', group: 'أدوات' },
  { word: 'مظلة', hint: 'بتحمينا من الشمس أو المطر.', group: 'أدوات' },
  { word: 'رحلة', hint: 'انتقال لمكان بهدف التجربة أو الزيارة.', group: 'أماكن' }
];

export function getWordScrambleLevel(stage: number): { stage: number; word: string; hint: string; group: string; letters: string[] } {
  if (!Number.isSafeInteger(stage) || stage < 1 || stage > GAME_STAGE_LIMITS['word-scramble']) {
    throw new RangeError('رقم مرحلة الكلمات خارج الحدود.');
  }
  const entry = WORDS[(stage - 1) % WORDS.length]!;
  const letters = Array.from(entry.word);
  const random = seededRandom(stage * 3571 + 99);
  const scrambled = shuffle(letters, random);
  if (scrambled.join('') === entry.word && scrambled.length > 1) scrambled.push(scrambled.shift()!);
  return { stage, word: entry.word, hint: entry.hint, group: entry.group, letters: scrambled };
}

export function validateWordScrambleContent(): string[] {
  const errors: string[] = [];
  if (WORDS.length !== GAME_STAGE_LIMITS['word-scramble']) errors.push('عدد الكلمات مش مطابق لعدد المراحل.');
  const unique = new Set<string>();
  WORDS.forEach((entry, index) => {
    if (!entry.word || Array.from(entry.word).length < 2 || !entry.hint || !entry.group) errors.push('بيانات الكلمة رقم ' + (index + 1) + ' ناقصة.');
    if (unique.has(entry.word)) errors.push('كلمة مكررة: ' + entry.word);
    unique.add(entry.word);
  });
  return errors;
}

const SCENES = [
  { sky: '#D9EFF0', ground: '#91C8A0', accent: '#F0C76E', objects: ['sun', 'tree', 'flower', 'house', 'bird', 'cloud'] },
  { sky: '#D8E5FA', ground: '#8DB7D0', accent: '#F4B7A2', objects: ['cloud', 'fish', 'sun', 'flower', 'tree', 'bird'] },
  { sky: '#F4E4C9', ground: '#B4C99B', accent: '#C98E6B', objects: ['house', 'tree', 'bird', 'flower', 'sun', 'cloud'] },
  { sky: '#D7E9E5', ground: '#9EB6D2', accent: '#B79EE6', objects: ['flower', 'cloud', 'house', 'fish', 'tree', 'sun'] },
  { sky: '#E8E0F2', ground: '#B0C6A0', accent: '#F2C66B', objects: ['bird', 'sun', 'tree', 'cloud', 'flower', 'house'] },
  { sky: '#CFE9EF', ground: '#C3B38F', accent: '#F19A9A', objects: ['fish', 'flower', 'cloud', 'bird', 'sun', 'tree'] }
] as const;

const SCENE_PALETTES = [
  { sky: '#D9EFF0', ground: '#91C8A0', accent: '#F0C76E' },
  { sky: '#D8E5FA', ground: '#8DB7D0', accent: '#F4B7A2' },
  { sky: '#F4E4C9', ground: '#B4C99B', accent: '#C98E6B' },
  { sky: '#D7E9E5', ground: '#9EB6D2', accent: '#B79EE6' },
  { sky: '#E8E0F2', ground: '#B0C6A0', accent: '#F2C66B' },
  { sky: '#CFE9EF', ground: '#C3B38F', accent: '#F19A9A' },
  { sky: '#F3DED5', ground: '#A6BFA8', accent: '#E5A85E' },
  { sky: '#D6E8E8', ground: '#9CB8A9', accent: '#E6A2A2' },
  { sky: '#E7E0D5', ground: '#9AAFC3', accent: '#DAAD69' },
  { sky: '#DDE1F4', ground: '#A7B995', accent: '#B494D1' }
] as const;

const OBJECT_POSITIONS = [[58, 82], [150, 76], [250, 88], [355, 78], [112, 185], [292, 184]] as const;

function objectDrawing(kind: string, color: string): string {
  switch (kind) {
    case 'sun':
      return '<g fill="' + color + '"><circle r="20"/><path d="M0-32v-8m0 80v-8m-32-32h-8m80 0h-8M-23-23l-6-6m58 58-6-6M23-23l6-6M-23 23l-6 6" stroke="' + color + '" stroke-width="6" stroke-linecap="round"/></g>';
    case 'tree':
      return '<rect x="-7" y="2" width="14" height="31" rx="5" fill="#8B654E"/><circle cy="-7" r="24" fill="' + color + '"/><circle cx="-17" cy="5" r="13" fill="' + color + '"/><circle cx="17" cy="5" r="13" fill="' + color + '"/>';
    case 'flower':
      return '<g fill="' + color + '"><circle cy="-18" r="11"/><circle cx="17" cy="-5" r="11"/><circle cx="11" cy="15" r="11"/><circle cx="-11" cy="15" r="11"/><circle cx="-17" cy="-5" r="11"/><circle r="9" fill="#F3C66B"/></g><path d="M0 14v26m0-9-12-7m12 1 12-7" stroke="#49866B" stroke-width="5" fill="none" stroke-linecap="round"/>';
    case 'house':
      return '<path d="M-28-4 0-27 28-4v34h-56Z" fill="' + color + '"/><path d="M-34-4 0-32 34-4" fill="none" stroke="#855C4A" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/><rect x="-8" y="8" width="16" height="22" rx="3" fill="#F6E8C8"/><rect x="-22" y="2" width="10" height="10" rx="2" fill="#D9F1EC"/>';
    case 'cloud':
      return '<g fill="#FFFFFF"><circle cx="-17" cy="3" r="15"/><circle cy="-8" r="20"/><circle cx="19" cy="4" r="15"/><rect x="-26" y="2" width="52" height="17" rx="8"/></g><circle cx="25" cy="-22" r="4" fill="' + color + '"/>';
    case 'fish':
      return '<ellipse cx="-2" cy="0" rx="25" ry="16" fill="' + color + '"/><path d="m20 0 20-15v30Z" fill="#E78D80"/><circle cx="-13" cy="-4" r="3.5" fill="#26374B"/><path d="M-1-13v26m9-24v22" stroke="#FFFFFF" stroke-width="3" opacity=".75"/>';
    case 'bird':
      return '<path d="M-29 4Q-18-18 0 0Q18-18 29 4Q12 25-8 15Z" fill="' + color + '"/><circle cx="12" cy="-3" r="3" fill="#26374B"/><path d="m29 5 15 5-15 5" fill="#E7A76B"/>';
    default:
      return '<path d="M0-29 8-9 29-9 12 4 18 26 0 13-18 26-12 4-29-9-8-9Z" fill="' + color + '"/>';
  }
}

function renderSpotPanel(level: SpotDifferenceLevel, right: boolean, found: Set<number>, hintTarget: number | null): string {
  const scene = SCENES[level.theme]!;
  const palette = SCENE_PALETTES[level.palette]!;
  const background = '<rect width="420" height="250" rx="22" fill="' + palette.sky + '"/><circle cx="345" cy="42" r="25" fill="#FFFFFF" opacity=".35"/><path d="M0 170Q90 132 170 170T340 160T420 164V250H0Z" fill="' + palette.ground + '"/><path d="M0 207Q100 190 205 212T420 205V250H0Z" fill="#FFFFFF" opacity=".13"/>';
  const items = scene.objects.map((kind, index) => {
    const [x, y] = OBJECT_POSITIONS[index]!;
    const differs = right && isSpotDifferenceTarget(level, index);
    const variation = level.variations[index] ?? 0;
    const fill = differs && variation === 0 ? '#ED786F' : differs && variation === 1 ? '#F1CE63' : differs && variation === 2 ? '#6CA9D9' : differs && variation === 3 ? '#A18ADB' : palette.accent;
    const scale = differs && variation === 1 ? 1.33 : 1;
    const rotate = differs && variation === 2 ? 34 : 0;
    const missing = differs && variation === 3;
    let drawing = missing ? '' : objectDrawing(kind, fill);
    if (differs && variation === 4) drawing += '<path d="m25-31 5 11 12 1-9 8 3 12-11-6-11 6 3-12-9-8 12-1Z" fill="#ED786F" stroke="#FFFFFF" stroke-width="2"/>'
    const mark = found.has(index) ? '<circle cx="' + x + '" cy="' + y + '" r="34" fill="#67C9A4" fill-opacity=".15" stroke="#258F75" stroke-width="4"/>' : hintTarget === index ? '<circle cx="' + x + '" cy="' + y + '" r="34" fill="none" stroke="#F0A94D" stroke-width="4" stroke-dasharray="7 5"/>' : '';
    const hotspot = '<circle data-action="spot" data-index="' + index + '" cx="' + x + '" cy="' + y + '" r="34" fill="transparent" style="cursor:pointer"/>';
    return '<g transform="translate(' + x + ' ' + y + ') rotate(' + rotate + ') scale(' + scale + ')">' + drawing + '</g>' + mark + hotspot;
  }).join('');
  return '<svg viewBox="0 0 420 250" role="img" aria-label="' + (right ? 'الصورة التانية' : 'الصورة الأولى') + '">' + background + items + '</svg>';
}

function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, character => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[character] ?? character);
}

export class BrainGame {
  private readonly controller = new AbortController();
  private paused = false;
  private completedNotified = false;
  private activeSlot = 0;
  private activeColor = 0;
  private codeGuess: number[];
  private codeAttempts: Array<{ guess: number[]; exact: number; misplaced: number }> = [];
  private codeWon = false;
  private codeLost = false;
  private codeHintUsed = false;
  private codeMessage = 'اختار لون، وبعدها اضغط على الخانة اللي عايزه تحطّه فيها.';
  private readonly spotFound = new Set<number>();
  private spotMisses = 0;
  private spotHintUsed = false;
  private spotHintTarget: number | null = null;
  private spotMessage = 'دور على الاختلافات الخمسة واضغط على مكانها في أي صورة.';
  private wordSelected: number[] = [];
  private wordHintUsed = false;
  private wordMessage = 'رتّب الحروف بالضغط عليها، وبعدها اتأكد من إجابتك.';

  constructor(
    private readonly root: HTMLElement,
    private readonly gameId: BrainGameId,
    private readonly stage: number,
    private readonly callbacks: BrainGameCallbacks
  ) {
    this.codeGuess = Array(createCodeBreakerLevel(stage).slots).fill(-1) as number[];
  }

  mount(): void {
    if (!Number.isSafeInteger(this.stage) || this.stage < 1 || this.stage > GAME_STAGE_LIMITS[this.gameId]) {
      this.root.innerHTML = '<main class="subpage"><p class="puzzle-message">المرحلة دي مش موجودة.</p><button class="secondary-button" data-action="stages">رجوع للمراحل</button></main>';
    } else {
      this.render();
    }
    this.root.addEventListener('click', this.handleClick, { signal: this.controller.signal });
  }

  pause(): void { this.paused = true; }
  resume(): void { this.paused = false; }

  destroy(): void {
    this.controller.abort();
    this.root.replaceChildren();
  }

  private handleClick = (event: Event): void => {
    if (this.paused) return;
    const target = event.target;
    if (!(target instanceof Element)) return;
    const button = target.closest<HTMLElement>('[data-action]');
    if (!button || !this.root.contains(button)) return;
    const action = button.dataset.action;
    const index = Number(button.dataset.index);
    switch (action) {
      case 'home': this.callbacks.onHome(); return;
      case 'stages': this.callbacks.onStages(); return;
      case 'next': this.callbacks.onNext(this.stage + 1); return;
      case 'code-slot': {
        if (!Number.isInteger(index) || index < 0 || index >= this.codeGuess.length) return;
        const duplicateAt = this.codeGuess.findIndex((color, slot) => slot !== index && color === this.activeColor);
        if (duplicateAt !== -1) {
          this.codeMessage = 'اللون ده موجود في خانة تانية؛ اختار لون مختلف.';
          audio.play('blocked');
          this.render();
          return;
        }
        this.activeSlot = index;
        this.codeGuess[index] = this.activeColor;
        this.codeMessage = 'اختار اللون المناسب لكل خانة.';
        audio.play('tap');
        this.render();
        return;
      }
      case 'code-color': this.activeColor = index; audio.play('tap'); this.render(); return;
      case 'code-submit': this.submitCode(); return;
      case 'code-hint': this.hintCode(); return;
      case 'code-retry': this.resetCode(); return;
      case 'spot': this.selectSpot(index); return;
      case 'spot-hint': this.hintSpot(); return;
      case 'word-letter': this.wordSelected.push(index); this.wordMessage = 'كمّل ترتيب الحروف.'; audio.play('tap'); this.render(); return;
      case 'word-remove': this.wordSelected.splice(index, 1); this.wordMessage = 'تقدر تغيّر ترتيب الحروف براحتك.'; audio.play('tap'); this.render(); return;
      case 'word-check': this.checkWord(); return;
      case 'word-hint': this.hintWord(); return;
      case 'word-clear': this.wordSelected = []; this.wordMessage = 'ابدأ ترتيب الحروف من جديد.'; this.render(); return;
    }
  };

  private render(): void {
    if (this.gameId === 'code-breaker') this.root.innerHTML = this.renderCode();
    else if (this.gameId === 'spot-difference') this.root.innerHTML = this.renderSpot();
    else this.root.innerHTML = this.renderWord();
  }

  private shell(title: string, subtitle: string, body: string): string {
    return '<main class="subpage puzzle-screen puzzle-' + this.gameId + '">' +
      '<header class="subpage-header puzzle-header"><button class="icon-button home-button" data-action="home" aria-label="الرئيسية"><svg viewBox="0 0 24 24"><path d="m3 10 9-7 9 7v10a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1Z"/></svg></button>' +
      '<div><span class="eyebrow">' + title + '</span><strong>مرحلة ' + this.stage + '</strong></div><button class="text-button" data-action="stages">المراحل</button></header>' +
      '<section class="puzzle-heading"><p class="eyebrow">' + subtitle + '</p><h1>' + title + '</h1></section>' + body + '</main>';
  }

  private renderCompletion(stars: number, message: string, retryAction: string | null = null): string {
    const next = stars > 0 && this.stage < GAME_STAGE_LIMITS[this.gameId]
      ? '<button class="primary-button" data-action="next">المرحلة اللي بعدها</button>'
      : '';
    const retry = retryAction ? '<button class="secondary-button" data-action="' + retryAction + '">جرّب تاني</button>' : '';
    return '<section class="puzzle-result" role="status"><div class="result-medal"><svg viewBox="0 0 64 64"><path d="m32 5 7 17 18 1-14 12 5 18-16-10-16 10 5-18L7 23l18-1Z" fill="#F2C66B"/></svg></div><p class="eyebrow">نتيجتك</p><h2>' + message + '</h2><div class="result-stars">' + '★'.repeat(stars) + '☆'.repeat(3 - stars) + '</div><div class="result-actions">' + next + retry + '<button class="secondary-button" data-action="stages">قائمة المراحل</button></div></section>';
  }

  private renderCode(): string {
    const level = createCodeBreakerLevel(this.stage);
    const history = this.codeAttempts.map((attempt, row) =>
      '<div class="code-history-row"><span class="history-number">' + (row + 1) + '</span><div class="code-mini-row">' +
      attempt.guess.map(color => '<i style="--token-color:' + CODE_COLORS[color] + '"></i>').join('') +
      '</div><span class="history-feedback"><b>' + attempt.exact + '</b> في مكانهم <b>' + attempt.misplaced + '</b> في مكان تاني</span></div>'
    ).join('');
    const slots = this.codeGuess.map((color, index) =>
      '<button type="button" class="code-slot ' + (this.activeSlot === index ? 'is-active' : '') + '" data-action="code-slot" data-index="' + index + '" aria-label="الخانة ' + (index + 1) + '" style="--token-color:' + (color >= 0 ? CODE_COLORS[color] : 'transparent') + '"><i></i><small>' + (index + 1) + '</small></button>'
    ).join('');
    const palette = Array.from({ length: level.palette }, (_, index) =>
      '<button type="button" class="palette-token ' + (this.activeColor === index ? 'is-selected' : '') + '" data-action="code-color" data-index="' + index + '" style="--token-color:' + CODE_COLORS[index] + '" aria-label="' + CODE_COLOR_NAMES[index] + '"></button>'
    ).join('');
    let result = '';
    if (this.codeWon) result = this.renderCompletion(this.codeAttempts.length <= 3 ? 3 : this.codeAttempts.length <= 6 ? 2 : 1, 'فكّيت الشفرة بنجاح!');
    else if (this.codeLost) result = this.renderCompletion(0, 'المحاولات خلصت، جرّب تاني.', 'code-retry');
    return this.shell('شفرة الرموز', 'فكّر في كل محاولة', '<section class="puzzle-card"><div class="code-meta"><span>المحاولات</span><b>' + this.codeAttempts.length + ' / ' + level.maxAttempts + '</b></div><p class="puzzle-instruction">كوّن شفرة من ' + level.slots + ' ألوان مختلفة. التلميح هيقولك كام لون صح وفي مكانه.</p>' +
      '<div class="code-slots">' + slots + '</div><p class="mini-label">اختار لون</p><div class="code-palette">' + palette + '</div>' +
      '<p class="puzzle-message" role="status">' + escapeHtml(this.codeMessage) + '</p><div class="puzzle-actions"><button class="primary-button" data-action="code-submit" ' + (this.codeGuess.some(color => color < 0) || this.codeWon || this.codeLost ? 'disabled' : '') + '>تأكيد المحاولة</button><button class="secondary-button" data-action="code-hint" ' + (this.codeHintUsed || this.codeWon || this.codeLost ? 'disabled' : '') + '>تلميح واحد</button></div></section>' +
      (history ? '<section class="code-history"><h2>محاولاتك</h2>' + history + '</section>' : '') + result);
  }

  private submitCode(): void {
    if (this.codeGuess.some(color => color < 0) || this.codeWon || this.codeLost) return;
    const level = createCodeBreakerLevel(this.stage);
    const score = scoreCodeGuess(level.secret, this.codeGuess);
    this.codeAttempts.push({ guess: [...this.codeGuess], ...score });
    if (score.exact === level.slots) {
      this.codeWon = true;
      this.codeMessage = 'الشفرة اتفكت.';
      this.notifyComplete(this.codeAttempts.length <= 3 ? 3 : this.codeAttempts.length <= 6 ? 2 : 1);
      audio.play('success');
    } else if (this.codeAttempts.length >= level.maxAttempts) {
      this.codeLost = true;
      this.codeMessage = 'وصلت للحد الأقصى من المحاولات.';
      audio.play('blocked');
    } else {
      this.codeMessage = 'نتيجتك: ' + score.exact + ' صح في مكانهم، و' + score.misplaced + ' صح بس في مكان تاني.';
      audio.play('tap');
    }
    this.codeGuess = Array(level.slots).fill(-1) as number[];
    this.activeSlot = 0;
    this.render();
  }

  private hintCode(): void {
    if (this.codeHintUsed || this.codeWon || this.codeLost) return;
    const level = createCodeBreakerLevel(this.stage);
    const position = Math.floor(this.stage % level.slots);
    this.activeSlot = position;
    this.activeColor = level.secret[position]!;
    this.codeGuess[position] = level.secret[position]!;
    this.codeHintUsed = true;
    this.codeMessage = 'الخانة رقم ' + (position + 1) + ' لونها ' + CODE_COLOR_NAMES[this.activeColor] + '.';
    audio.play('open');
    this.render();
  }

  private resetCode(): void {
    this.codeGuess = Array(createCodeBreakerLevel(this.stage).slots).fill(-1) as number[];
    this.codeAttempts = [];
    this.codeWon = false;
    this.codeLost = false;
    this.codeHintUsed = false;
    this.completedNotified = false;
    this.codeMessage = 'ابدأ محاولة جديدة. اختار لون لكل خانة.';
    this.render();
  }

  private renderSpot(): string {
    const level = createSpotDifferenceLevel(this.stage);
    const found = this.spotFound.size;
    const left = renderSpotPanel(level, false, this.spotFound, this.spotHintTarget);
    const right = renderSpotPanel(level, true, this.spotFound, this.spotHintTarget);
    const result = found === 5 ? this.renderCompletion(this.spotMisses <= 1 ? 3 : this.spotMisses <= 4 ? 2 : 1, 'عينك لقطت كل الاختلافات!') : '';
    return this.shell('مين المختلف؟', 'لاحظ التفاصيل الصغيرة', '<section class="puzzle-card"><div class="spot-progress"><span>الاختلافات</span><b>' + found + ' / 5</b></div><div class="spot-track"><i style="width:' + (found * 20) + '%"></i></div><div class="spot-pictures"><div class="spot-frame"><span>الصورة الأولى</span>' + left + '</div><div class="spot-frame"><span>الصورة التانية</span>' + right + '</div></div><p class="puzzle-message" role="status">' + escapeHtml(this.spotMessage) + '</p><div class="puzzle-actions"><button class="secondary-button" data-action="spot-hint" ' + (this.spotHintUsed || found === 5 ? 'disabled' : '') + '>ورّيني تلميح</button><span class="spot-misses">محاولات غلط: ' + this.spotMisses + '</span></div></section>' + result);
  }

  private selectSpot(index: number): void {
    if (!Number.isInteger(index) || index < 0 || index >= 6 || this.spotFound.size === 5) return;
    if (this.spotFound.has(index)) return;
    const level = createSpotDifferenceLevel(this.stage);
    if (!isSpotDifferenceTarget(level, index)) {
      this.spotMisses += 1;
      this.spotHintTarget = null;
      this.spotMessage = 'قريب، بس التفصيلة دي زي بعض في الصورتين. جرّب عنصر تاني.';
      audio.play('blocked');
      this.render();
      return;
    }
    this.spotHintTarget = null;
    this.spotFound.add(index);
    this.spotMessage = 'صح! لقيت اختلاف كمان.';
    audio.play('success');
    if (this.spotFound.size === 5) {
      const stars = this.spotMisses <= 1 ? 3 : this.spotMisses <= 4 ? 2 : 1;
      this.notifyComplete(stars);
    }
    this.render();
  }

  private hintSpot(): void {
    if (this.spotHintUsed || this.spotFound.size === 5) return;
    const level = createSpotDifferenceLevel(this.stage);
    this.spotHintTarget = level.differentObjects.find(index => !this.spotFound.has(index)) ?? null;
    this.spotHintUsed = true;
    this.spotMessage = 'بص على الدايرة المنقطة، فيها اختلاف مستخبي.';
    audio.play('open');
    this.render();
  }

  private renderWord(): string {
    const level = getWordScrambleLevel(this.stage);
    const selected = this.wordSelected.map(index => level.letters[index] ?? '').join('');
    const answer = Array.from({ length: Array.from(level.word).length }, (_, index) =>
      '<button type="button" class="word-answer-slot" data-action="word-remove" data-index="' + index + '" aria-label="احذف الحرف من الخانة ' + (index + 1) + '">' + escapeHtml(Array.from(selected)[index] ?? 'ـ') + '</button>'
    ).join('');
    const letters = level.letters.map((letter, index) => {
      const used = this.wordSelected.includes(index);
      return '<button type="button" class="letter-tile ' + (used ? 'is-used' : '') + '" data-action="word-letter" data-index="' + index + '" ' + (used ? 'disabled' : '') + '>' + escapeHtml(letter) + '</button>';
    }).join('');
    const solved = this.wordMessage === 'مظبوط! الكلمة اتكوّنت.';
    const result = solved ? this.renderCompletion(this.wordHintUsed ? 2 : 3, 'إجابة صحيحة!') : '';
    return this.shell('الكلمة المبعثرة', level.group, '<section class="puzzle-card"><div class="word-clue"><span class="mini-label">التلميح</span><p>' + escapeHtml(level.hint) + '</p></div><div class="word-answer" dir="rtl">' + answer + '</div><div class="word-letters" dir="rtl">' + letters + '</div><p class="puzzle-message" role="status">' + escapeHtml(this.wordMessage) + '</p><div class="puzzle-actions"><button class="primary-button" data-action="word-check" ' + (this.wordSelected.length !== level.letters.length || solved ? 'disabled' : '') + '>تأكيد الكلمة</button><button class="secondary-button" data-action="word-hint" ' + (this.wordHintUsed || solved ? 'disabled' : '') + '>كشف حرف</button><button class="secondary-button" data-action="word-clear" ' + (this.wordSelected.length === 0 || solved ? 'disabled' : '') + '>مسح الترتيب</button></div></section>' + result);
  }

  private checkWord(): void {
    const level = getWordScrambleLevel(this.stage);
    const answer = this.wordSelected.map(index => level.letters[index] ?? '').join('');
    if (answer === level.word) {
      this.wordMessage = 'مظبوط! الكلمة اتكوّنت.';
      const stars = this.wordHintUsed ? 2 : 3;
      this.notifyComplete(stars);
      audio.play('success');
    } else {
      this.wordMessage = 'مش هي دي الكلمة. جرّب ترتيب تاني.';
      audio.play('blocked');
    }
    this.render();
  }

  private hintWord(): void {
    if (this.wordHintUsed) return;
    const level = getWordScrambleLevel(this.stage);
    const expected = Array.from(level.word);
    const selectedIsCorrectPrefix = this.wordSelected.every((letterIndex, position) =>
      level.letters[letterIndex] === expected[position]
    );
    if (!selectedIsCorrectPrefix) this.wordSelected = [];
    const targetPosition = this.wordSelected.length;
    const targetLetter = expected[targetPosition];
    const available = level.letters.findIndex((letter, index) => letter === targetLetter && !this.wordSelected.includes(index));
    if (available >= 0) this.wordSelected.push(available);
    this.wordHintUsed = true;
    this.wordMessage = targetPosition === 0 ? 'كشفنالك أول حرف. كمّل عليه.' : 'كشفنالك الحرف اللي بعده.';
    audio.play('open');
    this.render();
  }

  private notifyComplete(stars: number): void {
    if (this.completedNotified) return;
    this.completedNotified = true;
    progress.completeStage(this.gameId, this.stage, stars);
    this.callbacks.onComplete(this.stage, stars);
  }
}
