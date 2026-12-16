// Labels for trial lesson bookings (values match the trial_bookings table checks).
export const PROGRAMS: Record<string, string> = {
  arabic: "اللغة العربية لغير الناطقين بها",
  quran: "القرآن الكريم (تلاوة وحفظ)",
  tajweed: "التجويد",
  islamic: "الدراسات الإسلامية",
};
export const LEVELS: Record<string, string> = {
  unknown: "لا أعرف بعد",
  beginner: "مبتدئ",
  intermediate: "متوسط",
  advanced: "متقدم",
};
export const TRIAL_STATUS: Record<string, string> = {
  new: "جديد",
  contacted: "تم التواصل",
  scheduled: "تم تحديد الموعد",
  completed: "تمت الحصة",
  cancelled: "ملغي",
  no_show: "لم يحضر",
};
