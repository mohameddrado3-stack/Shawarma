# Android native build

مشروع Android الأصلي بيتولد من إعدادات Capacitor وقت تجهيز بيئة Android. مجلد Android الناتج مش متخزن في Git؛ ده بيمنع رفع ملفات SDK أو نواتج البناء بالخطأ.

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
- ينشئ مشروع Capacitor Android المؤقت، يزامن الأصول والإضافات، ثم يبني Debug APK.
- يرفع الملف `shawarma-debug-apk` كـArtifact لمدة 14 يومًا.

## آخر بناء ناجح
- Android APK workflow run #5 على فرع `develop` انتهى بنجاح.
- Gradle: `BUILD SUCCESSFUL`.
- Artifact: `shawarma-debug-apk`، بحجم 4,591,677 bytes، وصالح للتنزيل من صفحة تشغيل GitHub Actions.
- تم التحقق من أن الحزمة تحتوي `app-debug.apk`، وأن Capacitor appId هو `com.shawarma.midnight`.
- البناء Debug وليس إصدار Release موقعًا بمفتاح نشر. بعد التنزيل، يجب تثبيته وتجربته على جهاز Android حقيقي.

لا ترفع ملفات `build/` أو SDK أو مفاتيح توقيع أو أسرار إلى المستودع.
