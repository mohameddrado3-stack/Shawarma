# هندسة مشروع شاورما

## القرار التقني
تطبيق Android-first يعمل محليًا بعد التثبيت. GitHub لإدارة المصدر ومراجعة التغييرات وتشغيل الفحوصات والبناء، وCapacitor لتغليف تطبيق الويب.

| الطبقة | التقنية | المسؤولية |
|---|---|---|
| الواجهات | HTML5 + CSS3 + SVG | الشاشات والرسومات |
| منطق التطبيق والألعاب | TypeScript | التنقل والحالات والقواعد |
| بيانات التطبيق | TypeScript + JSON | تعريف الألعاب وحدود المراحل وبيانات Ball Sort |
| التطوير والتجميع | Vite | خادم التطوير وتجميع الملفات |
| حاوية Android | Capacitor 9 | تشغيل التطبيق داخل Android WebView |
| البيانات المحلية | Local Storage / IndexedDB | التقدم والإعدادات والجلسات ومشاريع الرسم |
| المصدر والبناء | GitHub + GitHub Actions | المراجعة والفحوصات وملف APK |

## الهيكل الفعلي

```text
public/
  assets/
    icons/
    images/
  manifest.json
src/
  app/                 # App lifecycle, router, entry point
  core/                # audio, music, progress, storage, animation, screens
  data/
    games.ts
    game-limits.ts
  ui/
    pages/
    home/
    notifications/
  games/
    art-studio/
    ball-sort/
    memory-garden/
    arrow-puzzle/
  styles/
tests/
  app/
  core/
  ui/
  art-studio/
  ball-sort/
  memory-garden/
  arrow-puzzle/
docs/
.github/
  workflows/
```

بيانات المراحل موجودة داخل مجلد اللعبة نفسها. لا يوجد مجلد `src/data/levels` مستخدم، ولا يوجد حاليًا نظام ترجمة منفصل موصول بالواجهات؛ النصوص الفعلية مكتوبة داخل وحدات الشاشات والألعاب بالعامية المصرية.

## تدفق التشغيل
1. `index.html` يشغّل `src/app/main.ts`.
2. تظهر شاشة Splash الشتوية ثم القائمة الرئيسية.
3. يختار اللاعب لعبة، ثم شاشة التعريف أو المراحل حسب اللعبة.
4. تُحمّل وحدات الألعاب الثقيلة عند فتح اللعبة باستخدام dynamic import.
5. تحفظ الأنظمة التقدم والإعدادات محليًا.
6. تستجيب الألعاب لأحداث إيقاف التطبيق واستئنافه؛ يجب اختبار هذا السلوك على Android فعليًا.

## قواعد الاعتمادية
- لا تعتمد أي لعبة على API خارجي أثناء اللعب.
- بيانات Ball Sort منفصلة في JSON؛ ومراحل Memory Garden وArrow Puzzle تُنشأ من مولدات TypeScript.
- لكل لعبة مجلد منطق وأنماط واختبارات.
- حدود المراحل مركزية في `src/data/game-limits.ts`.
- أخطاء التخزين أو الملفات التالفة يجب أن تُرفض دون إسقاط التطبيق.
- الأصول النهائية محلية ومرخصة.
- نجاح CI لا يعادل اختبار جهاز.
