# شاورما

تطبيق Android أوفلاين بيجمع أربع ألعاب مستقلة في تجربة واحدة، بواجهة عامية مصرية وهوية ليلية كحلي وذهبي ووردي وفيروزي.

## التقنية المعتمدة
- TypeScript + HTML5 + CSS3 + SVG.
- Vite للتطوير وتجميع ملفات الويب.
- Capacitor لتغليف التطبيق كتطبيق Android.
- GitHub لإدارة المصدر، وGitHub Actions للفحص والبناء.
- Local Storage للتقدم والإعدادات والجلسات، وIndexedDB لمشاريع الرسم.
- لا تسجيل دخول ولا خادم مطلوب أثناء اللعب.

**مهم:** GitHub مكان إدارة الكود والبناء؛ تشغيل التطبيق على Android يتم عبر Capacitor ومشروع Android الناتج عنه.

## الفروع
- `main`: النسخة المستقرة.
- `develop`: فرع التطوير والتجميع.
- لا Godot ضمن التقنية المعتمدة.

## تشغيل المشروع
```bash
npm install
npm run dev
```

## الفحص
```bash
npm run test
npm run build
```

## تجهيز Android محليًا
```bash
npm install
npm run build
npm run android:add
npm run android:sync
npm run android:open
```

## الألعاب
- **Art Studio:** أدوات رسم وطبقات وUndo/Redo ومعرض وحفظ IndexedDB وتصدير PNG. تحديات الرسم لم تُعتمد بعد لأن عددها وطريقة تقييمها ما زالا قرارًا مفتوحًا.
- **Ball Sort:** 100 مرحلة، قوانين نقل مستقلة، Hint وUndo وExtra Tube وRestart، ومسارات حل يتم التحقق منها.
- **Memory Garden:** وضع عادي وتحدي وقت، 8–24 بطاقة، 12 رسمة أصلية، أدوات في الوضعين، وعد تنازلي مع شاشة انتهاء الوقت.
- **Arrow Puzzle:** 20 مرحلة في خمس عائلات، 5–7 أسهم، Solver للتحقق من الحلول، تصادم كامل، اختيار أقرب سهم باللمس، شاشة خسارة وإعادة المحاولة.

## الهوية والصوت
- أيقونة Android الأصلية وAdaptive Icon من `public/assets/icons/app-icon.svg`.
- غلاف مستقل في `public/assets/images/app-cover.svg`.
- ملفات Splash منفصلة portrait وlandscape في `public/assets/images/`.
- الألوان: كحلي `#11152c`، ذهبي `#f5c77f`، وردي `#ef9db8`، فيروزي `#82d5cf`، وليلكي `#b9a3e8`.
- الموسيقى والمؤثرات حاليًا إجرائية وتعمل دون ملفات خارجية؛ التسجيلات الحقيقية ما زالت مطلوبة.

## حالة التحقق الحالية
- GitHub Actions Web/Test run #197: **102 اختبارًا ناجحًا عبر 24 ملفًا**.
- TypeScript check وVite production build نجحا.
- Android APK run #19 نجح، والـAPK الداخلي حجمه 5,861,884 bytes.
- تحديث ملفات Splash المنفصلة والغلاف ينتظر فحص Android run #20.

نجاح الاختبارات والبناء لا يغني عن التثبيت والتجربة على جهاز Android فعلي. ما زالت اختبارات اللمس والأوفلاين والصوت والحفظ والأداء، وبناء Release موقّع، مطلوبة قبل اعتبار التطبيق جاهزًا للتوزيع.
