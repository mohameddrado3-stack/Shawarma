# Android native project

المشروع الأصلي هنا يتولد من إعدادات Capacitor عند تجهيز بيئة Android:

```bash
npm run build
npm run android:add
npm run android:sync
```

GitHub Actions ينشئ مجلد Android داخل بيئة البناء المؤقتة ثم ينتج APK كـArtifact. لا نرفع ملفات build أو SDK أو مفاتيح توقيع إلى المستودع.
