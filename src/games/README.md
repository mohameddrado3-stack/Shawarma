# دليل ملفات الألعاب ومستوياتها

الألعاب الأربع موجودة هنا تحت `src/games/`. كل مجلد يحتوي محرك اللعبة وواجهتها وملفات الأنماط، ومصدر بيانات المراحل موضح هنا:

| اللعبة | مجلد اللعبة | مصدر المستويات | العدد/النظام |
|---|---|---|---|
| Art Studio | `art-studio/` | `art-studio/levels/challenges.ts` | 20 تحدي رسم + رسم حر |
| Ball Sort | `ball-sort/` | `ball-sort/levels/levels.json` | 100 مرحلة ثابتة بحلول محفوظة |
| Memory Garden | `memory-garden/` | `memory-garden/level-data.ts` | 18 مرحلة تدرج أساسية ثم ترتيبات إضافية |
| Arrow Puzzle | `arrow-puzzle/` | `arrow-puzzle/level-data.ts` | 20 مرحلة في 5 عائلات × 4 تدويرات |

## ملفات تشغيل الألعاب
- `art-studio/art-studio.ts`
- `ball-sort/ball-sort.ts`
- `memory-garden/memory-garden.ts`
- `arrow-puzzle/arrow-puzzle.ts`

## الاختبارات
- Art Studio: `tests/art-studio/`
- Ball Sort: `tests/ball-sort/`
- Memory Garden: `tests/memory-garden/`
- Arrow Puzzle: `tests/arrow-puzzle/`

## طريقة التحقق
- Ball Sort: يتم فحص الـ100 تخطيط وإعادة تنفيذ كل نقلة من الحل المحفوظ.
- Memory Garden: كل مرحلة بتتولد من Seed ثابت، وتتراجع أعداد الأزواج والبطاقات وتفرّد الترتيب.
- Arrow Puzzle: الـSolver لازم يثبت تسلسل خروج كامل، مع فحص عدم تداخل الأسهم في بداية اللوحة.
- Art Studio: كل تحدي له تعليمات وقائمة مراجعة وأدوات وألوان مقترحة؛ التسليم ذاتي بعد تنفيذ رسم فعلي.
