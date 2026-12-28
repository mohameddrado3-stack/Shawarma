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

`npx cap add android` يتنفذ مرة واحدة فقط في بيئة عمل نظيفة. بعد إنشاء مجلد `android/`، استخدم `npx cap sync android` للتحديثات اللاحقة، وما تعيدش إنشاء المجلد فوق مشروع Android موجود.

## GitHub Actions

Workflow `.github/workflows/build-android.yml`:
- يشتغل يدويًا أو عند التغييرات المحددة على فرع `develop`.
- يثبت Node وAndroid SDK وJava.
- يبني الويب باستخدام `npm run build`.
- ينشئ مشروع Capacitor المؤقت ويزامن الأصول والإضافات.
- يحوّل `public/assets/icons/app-icon.svg` إلى أيقونات Android بدقات mdpi حتى xxxhdpi، ويجهز Adaptive Launcher Icon.
- يحوّل `app-splash-portrait.svg` و`app-splash-landscape.svg` إلى صور Splash للاتجاهين، ويتحقق من PNG signature والأبعاد.
- يبني Debug APK ويرفع `shawarma-debug-apk` كـArtifact لمدة 14 يومًا.

## آخر تحقق

- Android run #38 نجح على commit الكود `3b50581f791af76e9ad1ff61a9c952c53e8a938b`.
- Artifact `shawarma-debug-apk` حجمه 7,365,613 بايت.
- Web/Test #218 نجح على آخر commit `866f02db404c218c0f3b28063a39b6ddac4497e7` مع 116 اختبارًا عبر 27 ملفًا ونجاح TypeScript وVite build.
- نجاح البناء لا يثبت التثبيت والتشغيل أو الأداء على جهاز Android فعلي.

## حدود التحقق

- نجاح Gradle يثبت أن APK اتبنى، لكنه لا يثبت تشغيله على كل جهاز.
- يجب تثبيت APK على جهاز Android فعلي واختبار اللمس والصوت والأوفلاين والحفظ والأداء.
- Workflow الحالي يبني Debug APK فقط، وليس Release موقّعًا بمفتاح نشر.
- لا ترفع ملفات build أو SDK أو مفاتيح توقيع أو أسرار إلى المستودع.
