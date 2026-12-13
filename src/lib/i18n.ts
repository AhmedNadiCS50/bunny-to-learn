import { Language } from "@/types/platform";

export const translations = {
  ar: {
    brand: "Bunny To Learn",
    tagline: "رحلتك التعليمية التفاعلية بأسلوب البيكسل",
    heroBadge: "منصة تعليمية تفاعلية 100%",
    heroTitle: "اتعلّم، طبّق، وافتح المرحلة اللي بعدها!",
    heroSubtitle:
      "منصة Bunny To Learn بتجمعلك الدروس التفاعلية، الكويزات الذكية، تسليم المشاريع، والامتحانات المباشرة في رحلة شيقة ومريحة للعين.",
    startJourney: "ابدأ رحلتك الآن",
    studentLogin: "دخول الطالب",
    adminLogin: "دخول الأدمن",
    switchLang: "EN",
    featuresTitle: "ليه تتعلم مع Bunny To Learn؟",
    feature1Title: "تعلّم تدريجي ذكي",
    feature1Desc:
      "كل محاضرة بتتفتحلك لما تشاهد المحاضرة السابقة بالكامل، تجتاز الكويز بنسبة 80%، وتسلّم الواجب ويتم تصحيحه.",
    feature2Title: "دروس فيديو تفاعلية",
    feature2Desc:
      "شروحات فيديو واضحة وممتعة خطوة بخطوة مع متابعة دقيقة لنسبة إنجازك في كل محاضرة.",
    feature3Title: "امتحانات مباشرة بعداد وقت",
    feature3Desc:
      "امتحانات جماعية بتتفتح في وقت محدد لكل الطلبة بعداد تنازلي وتصحيح فوري.",
    feature4Title: "لوحة صدارة وتفاعل",
    feature4Desc:
      "اجمع نقاط XP مع كل فيديو وكويز ومشروع ونافس زمايلك على المركز الأول!",
    howItWorksTitle: "خطوات رحلتك في الكورس",
    step1: "1. شاهد المحاضرة كاملة",
    step2: "2. اجتاز الكويز (80%+)",
    step3: "3. سلّم الواجب والمشروع",
    step4: "4. الأدمن يصحح وتُفتح المحاضرة التالية",
    footerContact: "تواصل معنا عبر واتساب:",
    footerRights: "جميع الحقوق محفوظة © Bunny To Learn",
    whatsappNumber: "01112441633",

    // Auth & Onboarding
    authTitle: "تسجيل الدخول / إنشاء حساب",
    authSubtitle: "سجّل دخولك بحساب جوجل في ثواني وابدأ رحلتك التعليمية",
    continueWithGoogle: "المتابعة باستخدام جوجل",
    completeProfileTitle: "أكمل بياناتك للانطلاق",
    completeProfileSubtitle: "البيانات دي بتساعدنا نتابع مستواك ونتواصل معاك",
    fullName: "الاسم الكامل",
    phone: "رقم الهاتف",
    contactPhone: "رقم التواصل / ولي الأمر (واتساب)",
    birthDate: "تاريخ الميلاد",
    track: "الشعبة / المسار",
    trackArabic: "عربي",
    trackLanguages: "لغات",
    saveAndStart: "حفظ البيانات ودخول المنصة",
    loading: "جاري التحميل...",
    logout: "تسجيل الخروج",

    // Admin Login
    adminLoginTitle: "بوابة دخول الأدمن",
    adminLoginSubtitle: "مخصصة لإدارة المنصة والطلبة والمحتوى فقط",
    adminPinLabel: "رمز الأمان الخاص بالأدمن",
    adminVerifyBtn: "تحقق ودخول لوحة الأدمن",
    notAuthorizedAdmin: "هذا الإيميل غير مصرح له بالدخول كأدمن.",
    wrongPin: "رمز الأمان غير صحيح.",

    // Student Dashboard Tabs (6 sections)
    tabCourse: "الكورس",
    tabExams: "الامتحانات المباشرة",
    tabResources: "المصادر",
    tabSupport: "الدعم الفني",
    tabCommunity: "مجتمع الطلاب",
    tabLeaderboard: "لوحة الصدارة",
    tabProfile: "البروفايل",

    // Course section
    courseProgress: "تقدمك في الرحلة",
    lecturesList: "قائمة المحاضرات",
    lockedLecture: "مقفولة",
    unlockedLecture: "متاحة",
    completedLecture: "مكتملة",
    unlockRequirements: "شروط فتح المحاضرة التالية:",
    reqVideo: "مشاهدة الفيديو بالكامل",
    reqQuiz: "اجتياز الكويز بنسبة 80% على الأقل",
    reqAssignment: "تسليم الواجب وموافقة الأدمن",
    watchProgress: "نسبة المشاهدة",
    takeQuiz: "ابدأ الكويز الآن",
    submitQuiz: "إرسال الإجابات",
    quizResult: "نتيجة الكويز",
    quizPassedMsg: "مبروك! اجتزت الكويز بنجاح!",
    quizFailedMsg: "تحتاج 80% على الأقل للنجاح. حاول مرة أخرى!",
    assignmentSection: "تسليم الواجب / المشروع",
    assignmentLinkOrFile: "رابط المشروع (Google Drive / GitHub) أو رفع ملف",
    assignmentNotes: "ملاحظاتك للأدمن",
    submitAssignmentBtn: "إرسال الواجب للمراجعة",
    assignmentPending: "في انتظار تسليمك",
    assignmentSubmitted: "تم التسليم — في انتظار تصحيح الأدمن",
    assignmentApproved: "تم التصحيح والموافقة! المحاضرة التالية مفتوحة",
    assignmentRevision: "يحتاج تعديل — راجع ملاحظات الأدمن",
    adminFeedback: "ملاحظات الأدمن",

    // Live Exams
    liveExamsTitle: "الامتحانات المباشرة",
    examUpcoming: "يبدأ قريباً",
    examOpenNow: "متاح الآن",
    examEnded: "انتهى الوقت",
    examSubmittedBadge: "تم التسليم",
    startExam: "ابدأ الامتحان",
    timeLeft: "الوقت المتبقي",

    // Resources
    resourcesTitle: "المصادر والملفات التعليمية",
    openResource: "فتح / تحميل",

    // Support
    supportTitle: "الدعم الفني والتواصل",
    supportSubject: "عنوان المشكلة أو الاستفسار",
    supportMessage: "تفاصيل الرسالة",
    sendTicket: "إرسال للدعم الفني",
    whatsappDirect: "تواصل مباشر عبر واتساب",

    // Leaderboard
    leaderboardTitle: "لوحة الصدارة للأبطال",
    rank: "المركز",
    student: "الطالب",
    points: "النقاط (XP)",

    // Profile
    profileTitle: "الملف الشخصي",
    updateProfile: "تحديث البيانات",
    profileUpdated: "تم تحديث بياناتك بنجاح!",

    // Admin
    adminDashboard: "لوحة تحكم الأدمن",
    adminStudents: "الطلبة والمتابعة المباشرة",
    adminLectures: "المحاضرات والكورسات",
    adminAssignments: "تصحيح الواجبات",
    adminExams: "الامتحانات المباشرة",
    adminResources: "المصادر",
    adminSupport: "رسائل الدعم",
    onlineNow: "نشط الآن",
    offlineNow: "غير متصل",
    backToHome: "الرئيسية",
  },
  en: {
    brand: "Bunny To Learn",
    tagline: "Your Interactive Pixel-Art Learning Journey",
    heroBadge: "100% Interactive Learning Platform",
    heroTitle: "Learn, Build, and Unlock the Next Level!",
    heroSubtitle:
      "Bunny To Learn brings interactive video lessons, smart quizzes, project submissions, and live timed exams into one fun, eye-friendly pixel journey.",
    startJourney: "Start Your Journey",
    studentLogin: "Student Login",
    adminLogin: "Admin Portal",
    switchLang: "عربي",
    featuresTitle: "Why Learn with Bunny To Learn?",
    feature1Title: "Progressive Learning",
    feature1Desc:
      "Each lecture unlocks only after watching the previous video completely, scoring 80%+ on the quiz, and getting your assignment approved.",
    feature2Title: "Interactive Video Lessons",
    feature2Desc:
      "Clear, engaging step-by-step video lessons with real-time progress tracking for every lecture.",
    feature3Title: "Live Timed Exams",
    feature3Desc:
      "Scheduled exams opened by the admin for all students simultaneously with a live countdown timer.",
    feature4Title: "Leaderboard & XP",
    feature4Desc:
      "Earn XP points for every video, quiz, and project and compete for the #1 spot!",
    howItWorksTitle: "Your Course Journey",
    step1: "1. Watch Full Lecture",
    step2: "2. Pass Quiz (80%+)",
    step3: "3. Submit Assignment",
    step4: "4. Admin Approves & Unlocks Next",
    footerContact: "WhatsApp Support:",
    footerRights: "All Rights Reserved © Bunny To Learn",
    whatsappNumber: "01112441633",

    // Auth & Onboarding
    authTitle: "Sign In / Create Account",
    authSubtitle: "Sign in with Google in seconds and start your journey",
    continueWithGoogle: "Continue with Google",
    completeProfileTitle: "Complete Your Profile",
    completeProfileSubtitle: "Help us personalize your learning track and stay in touch",
    fullName: "Full Name",
    phone: "Phone Number",
    contactPhone: "Contact / Parent Phone (WhatsApp)",
    birthDate: "Birth Date",
    track: "Track / Section",
    trackArabic: "Arabic",
    trackLanguages: "Languages",
    saveAndStart: "Save & Enter Platform",
    loading: "Loading...",
    logout: "Sign Out",

    // Admin Login
    adminLoginTitle: "Admin Portal Login",
    adminLoginSubtitle: "Restricted to platform administrators",
    adminPinLabel: "Admin Security PIN",
    adminVerifyBtn: "Verify & Enter Admin Panel",
    notAuthorizedAdmin: "This Google email is not authorized as an Admin.",
    wrongPin: "Invalid Admin security PIN.",

    // Student Dashboard Tabs
    tabCourse: "Course",
    tabExams: "Live Exams",
    tabResources: "Resources",
    tabSupport: "Tech Support",
    tabCommunity: "Community",
    tabLeaderboard: "Leaderboard",
    tabProfile: "Profile",

    // Course section
    courseProgress: "Your Journey Progress",
    lecturesList: "Lectures",
    lockedLecture: "Locked",
    unlockedLecture: "Unlocked",
    completedLecture: "Completed",
    unlockRequirements: "Requirements to unlock next lecture:",
    reqVideo: "Watch the full video",
    reqQuiz: "Pass quiz with 80% or higher",
    reqAssignment: "Submit assignment & get Admin approval",
    watchProgress: "Watch Progress",
    takeQuiz: "Start Quiz",
    submitQuiz: "Submit Answers",
    quizResult: "Quiz Result",
    quizPassedMsg: "Awesome! You passed the quiz!",
    quizFailedMsg: "You need at least 80% to pass. Try again!",
    assignmentSection: "Assignment / Project Submission",
    assignmentLinkOrFile: "Project Link (Google Drive / GitHub) or Upload File",
    assignmentNotes: "Notes for Admin",
    submitAssignmentBtn: "Submit Assignment",
    assignmentPending: "Pending your submission",
    assignmentSubmitted: "Submitted — Waiting for Admin review",
    assignmentApproved: "Approved! Next lecture is unlocked",
    assignmentRevision: "Needs revision — Check Admin feedback",
    adminFeedback: "Admin Feedback",

    // Live Exams
    liveExamsTitle: "Live Timed Exams",
    examUpcoming: "Starts Soon",
    examOpenNow: "Open Now",
    examEnded: "Ended",
    examSubmittedBadge: "Submitted",
    startExam: "Start Exam",
    timeLeft: "Time Left",

    // Resources
    resourcesTitle: "Study Resources & Files",
    openResource: "Open / Download",

    // Support
    supportTitle: "Technical Support",
    supportSubject: "Subject",
    supportMessage: "Message Details",
    sendTicket: "Send Support Ticket",
    whatsappDirect: "Direct WhatsApp Support",

    // Leaderboard
    leaderboardTitle: "Student Leaderboard",
    rank: "Rank",
    student: "Student",
    points: "XP Points",

    // Profile
    profileTitle: "My Profile",
    updateProfile: "Update Profile",
    profileUpdated: "Profile updated successfully!",

    // Admin
    adminDashboard: "Admin Control Panel",
    adminStudents: "Students & Live Monitor",
    adminLectures: "Lectures & Courses",
    adminAssignments: "Grade Assignments",
    adminExams: "Live Exams",
    adminResources: "Resources",
    adminSupport: "Support Tickets",
    onlineNow: "Online Now",
    offlineNow: "Offline",
    backToHome: "Home",
  },
} as const;

export type TranslationKey = keyof typeof translations.ar;

export function getT(lang: Language) {
  return translations[lang];
}
