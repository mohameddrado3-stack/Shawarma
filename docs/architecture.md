# هندسة مشروع شاورما

## القرار التقني
تطبيق Android-first يعمل محليًا بعد التثبيت. GitHub لإدارة المصدر ومراجعة التغييرات وتشغيل الفحوصات والبناء، وCapacitor 9 لحاوية Android.

| الطبقة | التقنية | المسؤولية |
|---|---|---|
| الواجهة والرسومات | HTML5 + CSS3 + SVG | الصفحات والبطاقات والرسومات المحلية |
| منطق التطبيق والألعاب | TypeScript | التنقل والحالات والقواعد والمحتوى |
| التطوير والتجميع | Vite | التطوير وتجميع وحدات الويب |
| حاوية Android | Capacitor 9 | تشغيل التطبيق داخل Android WebView |
| البيانات المحلية | Local Storage / IndexedDB | التقدم والإعدادات والجلسات ومشاريع الرسم |
| الصوت | Web Audio | موسيقى إجرائية منفصلة لكل منطقة ومؤثرات |
| المصدر والبناء | GitHub + GitHub Actions | الاختبارات والتحقق وبناء APK |

## الهيكل
```text
public/assets/
  icons/
  images/
src/
  app/                 # bootstrap, routing, Android lifecycle
  core/                # storage, progress, audio, animation
  data/                # games registry and stage limits
  games/
    art-studio/
    memory-garden/
    code-breaker/      # deterministic code generation and scoring
    spot-difference/   # 60 local illustrated difference boards
    word-scramble/     # 100 Arabic word puzzles
    brain-games/       # shared puzzle screen controller
    shared/            # deterministic random helpers
  shared/
  styles/
  ui/
    pages/
    notifications/
tests/
  app/
  core/
  ui/
  art-studio/
  memory-garden/
  games/
```

## تدفق التشغيل
1. `index.html` يشغّل `src/app/main.ts`.
2. تظهر شاشة بداية قصيرة، ثم يصدر الراوتر إشعار المسار الأول ويعرض الرئيسية.
3. يتم تحميل بيانات بطاقات الألعاب الخمسة من سجل واحد.
4. يتم تحميل محرك اللعبة الثقيل عند فتحه فقط.
5. كل لعبة تحفظ إنجازاتها محليًا تحت معرّفها وحدودها المعتمدة.
6. Lifecycle موحد يوقف الصوت والجلسات عند التعليق ويعيدها عند الاستئناف.

## الاعتمادية
- لا تعتمد الألعاب على API خارجي أثناء اللعب.
- مولدات الألغاز حتمية؛ المرحلة نفسها تعطي نفس المحتوى.
- حدود المراحل مصدر واحد في `src/data/game-limits.ts`.
- التقدم القديم للألعاب التي خرجت من المنتج لا يؤثر على السجل الحالي.
- لا يتم قبول قفزات في المراحل أو تسجيل تقدم خارج الحدود.
- الاختبارات الآلية لا تستبدل اختبار Android فعليًا.
