export const TICKET_TYPES = [
  {
    id: "museum",
    label: "Museum Ticket",
    labelAr: "تذكرة المتحف",
    labelEs: "Entrada al museo",
    labelIt: "Biglietto del museo",
    needsLanguage: false,
    durationHours: null,
  },
  {
    id: "robot",
    label: "Robot Tour",
    labelAr: "جولة بالروبوت",
    labelEs: "Visita con robot",
    labelIt: "Tour con robot",
    needsLanguage: true,
    durationHours: 2, // مدة الرحلة ساعتين
  },
  {
    id: "self",
    label: "Self Guided Tour",
    labelAr: "جولة ذاتية",
    labelEs: "Visita autoguiada",
    labelIt: "Visita autonoma",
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
  {
    id: "English",
    label: "English",
    labelAr: "الإنجليزية",
    labelEs: "Inglés",
    labelIt: "Inglese",
  },
  {
    id: "Arabic",
    label: "Arabic",
    labelAr: "العربية",
    labelEs: "Árabe",
    labelIt: "Arabo",
  },
  {
    id: "Spanish",
    label: "Spanish",
    labelAr: "الإسبانية",
    labelEs: "Español",
    labelIt: "Spagnolo",
  },
  {
    id: "Italian",
    label: "Italian",
    labelAr: "الإيطالية",
    labelEs: "Italiano",
    labelIt: "Italiano",
  },
];

export const NATIONALITIES = [
  {
    id: "egyptian",
    label: "Egyptian",
    labelAr: "مصري",
    labelEs: "Egipcio",
    labelIt: "Egiziano",
  },
  {
    id: "other",
    label: "Other Nationality",
    labelAr: "جنسيات أخرى",
    labelEs: "Otra nacionalidad",
    labelIt: "Altra nazionalità",
  },
  {
    id: "expatriate",
    label: "Expatriate",
    labelAr: "مقيم",
    labelEs: "Residente",
    labelIt: "Residente",
  },
];

// الأسعار حسب نوع التذكرة ثم الجنسية.
// PRICES[typeId][nationality] = { adult, child, student }

const MUSEUM_PRICES = {
  egyptian: { adult: 220, child: 110, student: 110 },
  other: { adult: 34, child: 18, student: 18 },
  expatriate: { adult: 1000, child: 500, student: 500 },
};

export const PRICES = {
  museum: MUSEUM_PRICES,

  robot: {
    egyptian: { adult: 400, child: 200, student: 200 },
    other: { adult: 50, child: 25, student: 25 },
    expatriate: { adult: 1350, child: 700, student: 700 },
  },

  self: {
    egyptian: { adult: 350, child: 175, student: 175 },
    other: { adult: 40, child: 20, student: 20 },
    expatriate: { adult: 1200, child: 600, student: 600 },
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
    labelEs: "Adulto",
    labelIt: "Adulto",
    hint: "Ages 18 and above",
    hintAr: "18 سنة فأكثر",
    hintEs: "18 años o más",
    hintIt: "Dai 18 anni in su",
  },
  {
    id: "child",
    label: "Child",
    labelAr: "طفل",
    labelEs: "Niño",
    labelIt: "Bambino",
    hint: "Ages 6 to 17",
    hintAr: "من 6 إلى 17 سنة",
    hintEs: "De 6 a 17 años",
    hintIt: "Da 6 a 17 anni",
  },
  {
    id: "student",
    label: "Student",
    labelAr: "طالب",
    labelEs: "Estudiante",
    labelIt: "Studente",
    hint: "Valid student ID required",
    hintAr: "يشترط تقديم بطاقة طالب سارية",
    hintEs: "Se requiere una identificación de estudiante válida",
    hintIt: "È richiesto un documento studentesco valido",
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

const WEEK_ES = [
  "dom",
  "lun",
  "mar",
  "mié",
  "jue",
  "vie",
  "sáb",
];

const WEEK_IT = [
  "dom",
  "lun",
  "mar",
  "mer",
  "gio",
  "ven",
  "sab",
];

const MONTH_SHORT = [
  "Jan", "Feb", "Mar", "Apr", "May", "Jun",
  "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
];

const MONTH_AR = [
  "يناير", "فبراير", "مارس", "أبريل", "مايو", "يونيو",
  "يوليو", "أغسطس", "سبتمبر", "أكتوبر", "نوفمبر", "ديسمبر",
];

const MONTH_ES = [
  "ene", "feb", "mar", "abr", "may", "jun",
  "jul", "ago", "sep", "oct", "nov", "dic",
];

const MONTH_IT = [
  "gen", "feb", "mar", "apr", "mag", "giu",
  "lug", "ago", "set", "ott", "nov", "dic",
];

export function formatDate(date, language = "EN") {
  const dayOfWeek = date.getDay();
  const monthIndex = date.getMonth();

  let day;
  let month;

  if (language === "AR") {
    day = WEEK_AR[dayOfWeek];
    month = MONTH_AR[monthIndex];
  } else if (language === "ES") {
    day = WEEK_ES[dayOfWeek];
    month = MONTH_ES[monthIndex];
  } else if (language === "IT") {
    day = WEEK_IT[dayOfWeek];
    month = MONTH_IT[monthIndex];
  } else {
    day = WEEK_SHORT[dayOfWeek];
    month = MONTH_SHORT[monthIndex];
  }

  return `${day}, ${date.getDate()} ${month}, ${date.getFullYear()}`;
}