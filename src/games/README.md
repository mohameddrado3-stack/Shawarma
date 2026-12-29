# دليل ملفات الألعاب ومستوياتها

كل لعبة مستقلة في مجلدها تحت `src/games/`.

| اللعبة | المجلد | المحتوى |
|---|---|---|
| استوديو الرسم | `art-studio/` | رسم حر و20 تحديًا، طبقات وأدوات ومعرض ومشاريع محلية |
| حديقة الذاكرة | `memory-garden/` | وضع عادي ووقت، توليد حتمي حتى 10,000 مرحلة |
| شفرة الرموز | `code-breaker/logic.ts` | 100 شفرة حتمية وتقييم الألوان |
| مين المختلف؟ | `spot-difference/logic.ts` | 60 لوحة SVG وخمسة اختلافات في كل لوحة |
| الكلمة المبعثرة | `word-scramble/logic.ts` | 100 كلمة عربية فريدة مع تلميحات وتصنيفات |

## الملفات المشتركة
- `shared/random.ts`: أدوات توليد حتمي قابلة لإعادة الاختبار.
- `brain-games/brain-games.ts`: واجهة التحكم المشتركة للألعاب الذهنية.
- `data/game-limits.ts`: حدود المراحل الرسمية.

## ملفات الألعاب الحالية
- `art-studio/art-studio.ts`: الواجهة وأدوات الرسم والمعرض والاستيراد.
- `art-studio/drawing-engine.ts`: الرسم والفرش والأشكال والتدرج والملء.
- `art-studio/history.ts` و`flood-fill.worker.ts`: سجل التراجع والملء في Worker.
- `art-studio/project-manager.ts`: مشاريع الرسم والحفظ والتحقق.
- `memory-garden/memory-garden.ts`: قلب البطاقات والمطابقة والمؤقت والأدوات.
- `memory-garden/record-store.ts`: أفضل النتائج والنجوم حسب وضع اللعب.
- `code-breaker/logic.ts`: توليد الشفرات وتقييم المحاولات.
- `spot-difference/logic.ts`: توليد اللوحات ومناطق اللمس والفروق البصرية.
- `word-scramble/logic.ts`: الكلمات والتلميحات والخلط والتحقق.

## الاختبارات
- Art Studio: `tests/art-studio/`
- Memory Garden: `tests/memory-garden/`
- الألعاب الذهنية: `tests/games/brain-games.test.ts`

نجاح CI لا يغني عن اختبار APK فعليًا على Android.
