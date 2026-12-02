# دليل تشغيل ورفع منصة Bunny To Learn مجاناً (للمبتدئين)

مرحباً بك في منصة **Bunny To Learn**! هذا الدليل يشرح لك خطوة بخطوة كيفية ربط **Firebase** المجاني ورفع المنصة على **Vercel** مجاناً بدون أي خبرة برمجية.

---

## الخطوة 1: إنشاء مشروع Firebase مجاني
1. ادخل على [Firebase Console](https://console.firebase.google.com/) وسجل بحساب جوجل.
2. اضغط **Create a project** واكتب اسم المشروع مثلاً `bunny-to-learn`.
3. فعّل **Authentication** (تسجيل الدخول):
   - من القائمة اليسرى اختر **Build -> Authentication -> Get started**.
   - اختر **Google** وفعّلها (Enable) ثم احفظ.
4. فعّل **Firestore Database** (قاعدة البيانات):
   - اختر **Build -> Firestore Database -> Create database**.
   - اختر **Start in production mode**، ثم من تبويب **Rules** انسخ محتوى ملف `firestore.rules` الموجود في المشروع واضغط **Publish**.
5. فعّل **Storage** (لرفع فيديوهات MP4):
   - اختر **Build -> Storage -> Get started** (ملاحظة: إذا طلب Firebase ترقية لرفع الفيديوهات الكبيرة، يمكنك استخدام روابط Google Drive المباشرة أو YouTube غير المدرج مجاناً 100%).
6. احصل على مفاتيح الربط:
   - اضغط على أيقونة الترس بجانب **Project Overview** -> **Project settings**.
   - انزل للأسفل عند **Your apps** واضغط أيقونة الويب `</>` وسجّل التطبيق.
   - ستظهر لك قيم `apiKey`, `authDomain`, `projectId`, `storageBucket`, `messagingSenderId`, `appId`.

---

## الخطوة 2: الرفع على استضافة Vercel مجاناً
1. ارفع هذا المجلد على حسابك في **GitHub** (أو عبر Vercel CLI).
2. ادخل على [Vercel](https://vercel.com/) وسجل بحساب GitHub.
3. اضغط **Add New -> Project** واختر مستودع المشروع.
4. في قسم **Environment Variables** أضف المتغيرات التالية (من ملف `.env.example`):
   - `NEXT_PUBLIC_FIREBASE_API_KEY`
   - `NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN`
   - `NEXT_PUBLIC_FIREBASE_PROJECT_ID`
   - `NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET`
   - `NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID`
   - `NEXT_PUBLIC_FIREBASE_APP_ID`
   - `NEXT_PUBLIC_ADMIN_EMAILS` (اكتب إيميل جوجل الخاص بك هنا)
   - `NEXT_PUBLIC_ADMIN_PIN` (اكتب رقم سري خاص بك للأدمن مثلاً `2026`)
5. اضغط **Deploy**!
6. **خطوة مهمة جداً بعد الرفع**:
   - انسخ رابط موقعك من Vercel (مثلاً `bunny-to-learn.vercel.app`).
   - ارجع إلى **Firebase -> Authentication -> Settings -> Authorized domains** وأضف رابط موقعك لكي يعمل تسجيل الدخول بجوجل بدون أخطاء.

---

## نصائح تقنية مهمة جداً لك
1. **حماية الفيديو (Anti-Piracy)**:
   - المشغل المدمج يمنع التحميل، يمنع كليك يمين، يمنع تقديم الفيديو قبل مشاهدته، ويعرض **علامة مائية متحركة** باسم الطالب ورقمه وإيميله على الفيديو لمنع تصوير الشاشة.
2. **باقة Firebase المجانية والفيديوهات**:
   - باقة Firebase المجانية تعطي 1 جيجا تحميل يومياً؛ لو عندك طلبة كتير في نفس اليوم، ننصح برفع الفيديو على **YouTube كـ Unlisted (غير مدرج)** ووضع رابطه في لوحة الأدمن، أو استخدام **Cloudinary** المجاني (25 جيجا شهرياً).
