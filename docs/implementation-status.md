# حالة التنفيذ — شاورما

آخر تحديث: 28 ديسمبر 2026  
فرع المراجعة: `feature/winter-new-year-2027`  
Pull Request: #5 إلى `develop`  
`main` و`develop` لم يتم دمجهما أو تعديلهُما بواسطة هذه المراجعة.

## ما هو موجود
- تطبيق TypeScript + Vite + Capacitor 9.
- أربع ألعاب: Art Studio وBall Sort وMemory Garden وArrow Puzzle.
- واجهة عامية مصرية وهوية Winter New Year 2027.
- حفظ محلي للتقدم والإعدادات والجلسات، وIndexedDB لمشاريع الرسم.
- تحميل وحدات الألعاب عند فتحها.
- Workflows لفحص الويب وبناء Android Debug APK.

## تغييرات المراجعة الحالية
- معالجة تسرب DrawingEngine وتعارضات التحميل غير المتزامن في Art Studio.
- التحقق من ملفات مشاريع الرسم والحدود القصوى للتخزين.
- منع دمج الطبقات إذا كان سيغير تركيب الألوان.
- إيقاف/استئناف Ball Sort بصورة منظمة.
- إيقاظ AudioContext عند إلغاء الكتم.
- توحيد حدود المراحل وفصل سجلات نجوم Memory Garden.
- جعل روابط الأصول متوافقة مع النشر داخل مسار فرعي.
- حذف وحدات scaffolding غير المستخدمة وملفات placeholder.
- إضافة تقرير المراجعة الشاملة.

## ما لم يُعتمد بعد
- 20 تصميمًا مستقلًا بالكامل لـArrow Puzzle؛ اللوحات الحالية مشتقة من قالب أساسي.
- package-lock.json وإعادة البناء باستخدام npm ci.
- اختبار APK على جهاز Android فعلي.
- قياس استهلاك ذاكرة Art Studio على اللوحات الكبيرة.
- أصول صوتية مسجلة ونهائية.

## حالة الفحوصات — آخر تحقق
- آخر commit موثق: `770ab717d0a9f8e68ff4fd2ac429875ab02bf936`.
- Web/Test: 33 ملف اختبار، 164 اختبارًا ناجحًا.
- TypeScript وVite production build: نجاح.
- Android Debug APK: نجاح، Artifact باسم `shawarma-debug-apk`، حجمه 7,468,557 بايت، Run ID `52360642768`.
- Artifact صالح للتنزيل حتى 11 يناير 2027.
- لم يتم اختبار APK على جهاز Android فعلي.

راجع `docs/testing-checklist.md` و`docs/android-build.md` قبل اعتماد الإصدار.
