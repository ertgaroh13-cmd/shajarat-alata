/* =========================================================
   إعدادات «شجرة العطاء» — عدّلوا الأسماء من هنا فقط
   ========================================================= */
window.APP_CONFIG = {
  appName: "شجرة العطاء",
  tagline: "علوم وتطوّع",

  // بيانات المدرسة (تظهر في الشهادة)
  country: "المملكة العربية السعودية",
  ministry: "وزارة التعليم",
  region: "الإدارة العامة للتعليم بمنطقة جازان",
  schoolName: "ابتدائية الدريعية للبنات",
  scienceTeacher: "تقيه صميلي",
  principal: "ليلى سهلي",

  // الصفوف (تظهر للطالبات والطلاب، ومعها خيار «غير ذلك»)
  grades: ["الصف السادس", "الخامس أ", "الخامس ب", "الصف الثاني"],

  // الملفات
  logo: "logo.png",
  anthem: "sound.mp3",

  // الصوت: مستوى النشيد العادي، ومستواه لحظة أصوات التفاعل
  musicVolume: 0.25,
  duckVolume: 0.10,

  // مكان حفظ البيانات: "local" (هذا الجهاز) أو "firebase" أو "supabase"
  // شوفوا README لخطوات الربط
  storage: {
    provider: "local",
    firebase: { apiKey: "", authDomain: "", projectId: "", appId: "", collection: "participants" },
    supabase: { url: "", anonKey: "", table: "participants" }
  }
};
