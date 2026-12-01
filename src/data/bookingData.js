export const TICKET_TYPES = [
  {
    id: "museum",
    label: "Museum Ticket",
    labelAr: "تذكرة المتحف",
    needsLanguage: false,
    durationHours: null,
  },
  {
    id: "robot",
    label: "Robot Tour",
    labelAr: "جولة بالروبوت",
    needsLanguage: true,
    durationHours: 2, // مدة الرحلة ساعتين
  },
  {
    id: "self",
    label: "Self Guided Tour",
    labelAr: "جولة ذاتية",
    needsLanguage: true,
    durationHours: null,
  },
];

// days: أيام الأسبوع المتاحة (0 = الأحد ... 6 = السبت). لو مفيش days يبقى كل الأيام.
export const TIME_SLOTS = [
  { id: "08:00 AM" },
  { id: "11:00 AM" },
  { id: "01:00 PM" },
  { id: "03:00 PM" },
  { id: "05:00 PM", days: [3, 6] }, // الأربعاء والسبت بس
];

export const LANGUAGES = [
  { id: "English", label: "English", labelAr: "الإنجليزية" },
  { id: "Arabic", label: "Arabic", labelAr: "العربية" },
  { id: "Spanish", label: "Spanish", labelAr: "الإسبانية" },
  { id: "Italian", label: "Italian", labelAr: "الإيطالية" },
];

export const NATIONALITIES = [
  { id: "egyptian", label: "Egyptian", labelAr: "مصري" },
  { id: "other", label: "Other Nationality", labelAr: "جنسيات أخرى" },
  { id: "expatriate", label: "Expatriate", labelAr: "مقيم" },
];

// الأسعار حسب نوع التذكرة ثم الجنسية.
// PRICES[typeId][nationality] = { adult, child, student }
const MUSEUM_PRICES = {
  egyptian: { adult: 220, child: 110, student: 110 },
  other: { adult: 50, child: 30, student: 25 },
  expatriate: { adult: 500, child: 250, student: 250 }, // TODO: مؤقتة
};

export const PRICES = {
  museum: MUSEUM_PRICES,

  robot: {
    egyptian: { adult: 1000, child: 850, student: 750 }, // جنيه
    other: { adult: 50, child: 30, student: 25 }, // دولار (adult مؤقت: 40 أو 50)
    expatriate: MUSEUM_PRICES.expatriate, // TODO: مؤقتة
  },

  self: {
    egyptian: { adult: 800, child: 600, student: 500 }, // جنيه
    other: { adult: 30, child: 25, student: 20 }, // دولار
    expatriate: MUSEUM_PRICES.expatriate, // TODO: مؤقتة
  },
};

export const CURRENCY = {
  egyptian: "EGP",
  other: "USD",
  expatriate: "EGP",
};

export const VISITOR_TYPES = [
  {
    id: "adult",
    label: "Adult",
    labelAr: "بالغ",
    hint: "Ages 18 and above",
    hintAr: "18 سنة فأكثر",
  },
  {
    id: "child",
    label: "Child",
    labelAr: "طفل",
    hint: "Ages 6 to 17",
    hintAr: "من 6 إلى 17 سنة",
  },
  {
    id: "student",
    label: "Student",
    labelAr: "طالب",
    hint: "Valid student ID required",
    hintAr: "يشترط تقديم بطاقة طالب سارية",
  },
];

/* ---------- الوقت ---------- */

const toMinutes = (slot) => {
  const [hm, mer] = slot.split(" ");
  let [h, m] = hm.split(":").map(Number);
  if (mer === "PM" && h !== 12) h += 12;
  if (mer === "AM" && h === 12) h = 0;
  return h * 60 + m;
};

const fromMinutes = (total) => {
  const h24 = Math.floor(total / 60) % 24;
  const m = total % 60;
  const mer = h24 >= 12 ? "PM" : "AM";
  const h = h24 % 12 || 12;
  return {
    text: `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`,
    mer,
  };
};

// "08:00 AM" + 2 ساعات => "08:00 – 10:00 AM"
export function formatTimeRange(slot, hours) {
  if (!slot) return "";
  if (!hours) return slot;

  const start = fromMinutes(toMinutes(slot));
  const end = fromMinutes(toMinutes(slot) + hours * 60);

  return start.mer === end.mer
    ? `${start.text} – ${end.text} ${end.mer}`
    : `${start.text} ${start.mer} – ${end.text} ${end.mer}`;
}

/* ---------- التاريخ ---------- */

const WEEK_SHORT = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

const WEEK_AR = [
  "الأحد",
  "الإثنين",
  "الثلاثاء",
  "الأربعاء",
  "الخميس",
  "الجمعة",
  "السبت",
];

const MONTH_SHORT = [
  "Jan", "Feb", "Mar", "Apr", "May", "Jun",
  "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
];

const MONTH_AR = [
  "يناير", "فبراير", "مارس", "أبريل", "مايو", "يونيو",
  "يوليو", "أغسطس", "سبتمبر", "أكتوبر", "نوفمبر", "ديسمبر",
];

export function formatDate(date, language = "EN") {
  const isArabic = language === "AR";

  const day = isArabic ? WEEK_AR[date.getDay()] : WEEK_SHORT[date.getDay()];
  const month = isArabic
    ? MONTH_AR[date.getMonth()]
    : MONTH_SHORT[date.getMonth()];

  return `${day}, ${date.getDate()} ${month}, ${date.getFullYear()}`;
}