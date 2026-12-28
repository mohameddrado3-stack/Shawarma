# دليل ملفات الألعاب ومستوياتها

الألعاب الأربع موجودة تحت `src/games/`. بيانات مستويات كل لعبة بقت في مجلد `levels/` داخل مجلد اللعبة نفسه:

| اللعبة | مجلد البيانات | المحتوى |
|---|---|---|
| Art Studio | `art-studio/levels/challenges.ts` | 20 تحدي رسم متدرج + رسم حر |
| Ball Sort | `ball-sort/levels/levels.json` | 100 مرحلة ثابتة مع حلول محفوظة |
| Memory Garden | `memory-garden/levels/levels.ts` | توليد حتمي للبطاقات وتدرج 18 مرحلة أساسية |
| Arrow Puzzle | `arrow-puzzle/levels/levels.ts` | 20 مرحلة في خمس عائلات × أربع تدويرات |

## ملفات تشغيل الألعاب
- `art-studio/art-studio.ts`
- `ball-sort/ball-sort.ts`
- `memory-garden/memory-garden.ts`
- `arrow-puzzle/arrow-puzzle.ts`

ملفا التوافق `memory-garden/level-data.ts` و`arrow-puzzle/level-data.ts` ما زالا موجودين ويعيدان تصدير بيانات مجلد `levels/`، حتى لا تتعطل الاستيرادات الحالية.

## الاختبارات
- Art Studio: `tests/art-studio/`
- Ball Sort: `tests/ball-sort/`
- Memory Garden: `tests/memory-garden/`
- Arrow Puzzle: `tests/arrow-puzzle/`

## التحقق من المراحل
- Ball Sort: فحص 100 تخطيط فريد وإعادة تنفيذ كل نقلة من الحل المحفوظ.
- Memory Garden: كل مرحلة تتولد من Seed ثابت، مع فحص عدد الأزواج والبطاقات وتفرّد الترتيب.
- Arrow Puzzle: الـSolver يثبت تسلسل خروج كامل، مع فحص عدم تداخل الأسهم في بداية اللوحة.
- Art Studio: كل تحدٍ له فكرة وتعليمات وقائمة مراجعة وأدوات وألوان مقترحة؛ التسليم مراجعة ذاتية بعد تنفيذ رسم فعلي.
