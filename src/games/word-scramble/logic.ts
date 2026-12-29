import { GAME_STAGE_LIMITS } from '../../data/game-limits';
import { seededRandom, shuffle } from '../shared/random';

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

