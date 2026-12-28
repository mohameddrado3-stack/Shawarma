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

- Android run #28 نجح على commit `4e35c096c152a99fb70bd8ec34c6efcf0565bb16`.
- ملف APK الداخلي حجمه 7,856,066 بايت.
- فُحصت أيقونات Launcher بمقاسات 48، 72، 96، 144، و192 بكسل.
- فُحصت صور Splash portrait بدقة 1080×1920 وlandscape بدقة 1920×1080 داخل الحزمة.
- Web/Test #207 نجح على نفس commit مع 103 اختبارًا ونجاح TypeScript وVite build.

## حدود التحقق

- نجاح Gradle يثبت أن APK اتبنى، لكنه لا يثبت تشغيله على كل جهاز.
- يجب تثبيت APK على جهاز Android فعلي واختبار اللمس والصوت والأوفلاين والحفظ والأداء.
- Workflow الحالي يبني Debug APK فقط، وليس Release موقّعًا بمفتاح نشر.
- لا ترفع ملفات build أو SDK أو مفاتيح توقيع أو أسرار إلى المستودع.
