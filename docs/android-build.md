# Android native build

مشروع Android الأصلي بيتولد من إعدادات Capacitor داخل بيئة البناء. مجلد Android الناتج مش متخزن في Git؛ ده بيمنع رفع ملفات SDK أو نواتج البناء بالخطأ.

## إنشاء المشروع لأول مرة محليًا

```bash
npm install
npm run build
npx cap add android
npx cap sync android
npx cap open android
```

`npx cap add android` يتنفذ مرة واحدة فقط في بيئة عمل نظيفة. بعد إنشاء مجلد `android/`، استخدمي `npx cap sync android` للتحديثات اللاحقة، وما تعيديش إنشاء المجلد فوق مشروع Android موجود.

## GitHub Actions

Workflow `.github/workflows/build-android.yml`:
- يشتغل يدويًا من GitHub Actions، أو تلقائيًا عند تغييرات الكود المحددة على فرع `develop`.
- يثبت Node وAndroid SDK وJava.
- يبني الويب باستخدام `npm run build`.
- ينشئ مشروع Capacitor Android المؤقت ويزامن الأصول والإضافات.
- يحوّل `public/assets/icons/app-icon.svg` إلى أيقونات Android بدقات mdpi حتى xxxhdpi، ويجهز Adaptive Launcher Icon.
- يحوّل `public/assets/images/app-splash-portrait.svg` و`app-splash-landscape.svg` إلى صور Splash مناسبة لموارد portrait وlandscape.
- يبني Debug APK ويرفع `shawarma-debug-apk` كـArtifact لمدة 14 يومًا.

## حدود التحقق

- Android run #19 نجح في بناء Debug APK وفحص موارد الأيقونة.
- Android run #20 مطلوب للتحقق من صور Splash الجديدة داخل الحزمة.
- نجاح Gradle يثبت أن APK اتبنى، لكنه لا يثبت التشغيل على كل جهاز أو سلامة اللمس والصوت والأوفلاين.
- يجب تثبيت النسخة على جهاز Android فعلي والتحقق من الأيقونة وشاشة التشغيل واللمس والعمل دون إنترنت.
- Workflow الحالي يبني Debug APK فقط، وليس Release موقّعًا بمفتاح نشر.
- لا ترفع ملفات `build/` أو SDK أو مفاتيح توقيع أو أسرار إلى المستودع.
