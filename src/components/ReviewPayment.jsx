import { useState } from "react";
import {
  CreditCard,
  Banknote,
  Smartphone,
  Wallet,
  ShieldCheck,
  Check,
  Landmark,
  Calendar,
  Clock,
  Ticket,
  Users,
} from "lucide-react";
import Navbar from "./Navbar";
import { useLanguage } from "../context/LanguageContext";
import "../styles/ReviewPayment.css";

const STORAGE_KEY = "atharBooking";

const PAYMENT_METHODS = [
  {
    id: "card",
    title: "Visa / Card",
    titleAr: "فيزا / بطاقة بنكية",
    text: "Pay via POS terminal at the museum (Visa, Mastercard, Meeza).",
    textAr: "ادفع باستخدام ماكينة الدفع الإلكتروني في المتحف (فيزا، ماستركارد، ميزة).",
    Icon: CreditCard,
  },
  {
    id: "cash",
    title: "Cash",
    titleAr: "نقدًا",
    text: "Pay in cash directly at the museum entrance desk.",
    textAr: "ادفع نقدًا مباشرةً عند مكتب التذاكر بمدخل المتحف.",
    Icon: Banknote,
  },
  {
    id: "applepay",
    title: "Apple Pay",
    titleAr: "Apple Pay",
    text: "Tap to pay with Apple Pay at the museum POS counter.",
    textAr: "استخدم Apple Pay للدفع عند ماكينة الدفع الإلكتروني في المتحف.",
    Icon: Smartphone,
  },
  {
    id: "wallet",
    title: "Mobile Wallet",
    titleAr: "محفظة إلكترونية",
    text: "Pay using your e-wallet on arrival at the museum.",
    textAr: "ادفع باستخدام محفظتك الإلكترونية عند وصولك إلى المتحف.",
    Icon: Wallet,
  },
];

// بيانات تجريبية لو فتحتي الصفحة مباشرة من غير حجز
const DEMO = {
  contact: {
    fullName: "Ahmed Mohamed Hassan",
    email: "ahmed.hassan@example.com",
    mobile: "+20 100 123 4567",
    nationality: "Egypt (مصر)",
  },
  museum: "Grand Egyptian Museum",
  date: "27 Nov 2026",
  time: "11:00 AM - 01:00 PM",
  ticketType: "Museum Ticket",
  visitors: "2 Adults, 1 Child",
  currency: "EGP",
  amount: "550.00",
};

function readStored() {
  try {
    return JSON.parse(sessionStorage.getItem(STORAGE_KEY)) || null;
  } catch {
    return null;
  }
}

function patchStored(patch) {
  const current = readStored();
  if (!current) return;
  try {
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify({ ...current, ...patch }));
  } catch {
    /* ignore */
  }
}

// بيحوّل الحجز المتخزّن لشكل الشاشة
function toView(stored, isArabic) {
  if (!stored) {
    return {
      ...DEMO,
      date: isArabic ? "٢٧ نوفمبر ٢٠٢٦" : DEMO.date,
      time: isArabic ? "١١:٠٠ صباحًا - ٠١:٠٠ ظهرًا" : DEMO.time,
      ticketType: isArabic ? "تذكرة متحف" : DEMO.ticketType,
      visitors: isArabic ? "بالغان، طفل واحد" : DEMO.visitors,
    };
  }

  const d = stored.date ? new Date(stored.date) : null;
  const c = stored.contact || {};
  const rawVisitors = stored.visitorsText || "-";

  return {
    contact: {
      fullName: c.fullName || "-",
      email: c.email || "-",
      mobile: c.phone ? `${c.phoneCode || ""} ${c.phone}`.trim() : "-",
      nationality: c.nationality || "-",
    },
    museum: translateMuseum(stored.museum, isArabic),
    date: d
      ? d.toLocaleDateString(isArabic ? "ar-EG" : "en-GB", {
          day: "numeric",
          month: "short",
          year: "numeric",
        })
      : "-",
    time: stored.timeLabel || "-",
    ticketType: translateTicketType(stored.type, isArabic),
    visitors: translateVisitors(rawVisitors, isArabic),
    currency: stored.currency || "EGP",
    amount: Number(stored.ticketPrice || 0).toFixed(2),
  };
}

function translateMuseum(value, isArabic) {
  if (!isArabic || !value) return value || "-";
  const names = {
    "Grand Egyptian Museum": "المتحف المصري الكبير",
    "The Egyptian Museum": "المتحف المصري",
    "National Museum of Egyptian Civilization": "المتحف القومي للحضارة المصرية",
    "Luxor Museum": "متحف الأقصر",
    "Museum of Islamic Art": "متحف الفن الإسلامي",
    "Nubian Museum": "متحف النوبة",
  };
  return names[value] || value;
}

function translateTicketType(value, isArabic) {
  if (!isArabic || !value) return value || "-";
  const types = {
    "Museum Ticket": "تذكرة متحف",
    "Robot Tour": "جولة بالروبوت",
    "Self Guided Tour": "جولة ذاتية",
  };
  return types[value] || value;
}

function translateVisitors(value, isArabic) {
  if (!isArabic || !value || value === "-") return value || "-";
  return value
    .replace(/\bAdults?\b/gi, "بالغين")
    .replace(/\bChildren\b/gi, "أطفال")
    .replace(/\bChild\b/gi, "طفل")
    .replace(/\bStudents?\b/gi, "طلاب")
    .replace(/,\s*/g, "، ");
}

/* ------------------------------------------------------------------ */
/*  Props (كلها اختيارية):                                             */
/*   onBack        → الرجوع لصفحة بيانات التواصل                       */
/*   onEditContact → زرار Edit Details                                  */
/*   onEditBooking → زرار Edit في الـ Summary                          */
/*   onNext        → بعد Confirm Booking                               */
/* ------------------------------------------------------------------ */
export default function ReviewPayment({ onBack, onEditContact, onEditBooking, onNext }) {
  const { language } = useLanguage();
  const isArabic = language === "AR";
  const [view] = useState(() => toView(readStored(), isArabic));
  const [method, setMethod] = useState(() => readStored()?.paymentMethod || "card");
  const [agreed, setAgreed] = useState(false);

  const handleConfirm = () => {
    if (!agreed) return;
    // بيحفظ طريقة الدفع في الحجز
    patchStored({ paymentMethod: method, paymentLocation: "museum" });
    // TODO: هنا تنادي على الباك اند لو عايزة تسجّلي الحجز
    onNext?.();
  };

  return (
    <div className={`rp-page ${isArabic ? "rtl" : ""}`} dir={isArabic ? "rtl" : "ltr"}>
      <Navbar variant="booking" />

      <div className="rp-content">
        <h1 className="rp-title">
          {isArabic ? "مراجعة الحجز وتفضيلات الدفع" : "Review & Payment Preference"}
        </h1>

        <main className="rp-layout">
          {/* ---------------- Left card ---------------- */}
          <section className="rp-card rp-main">
            <div className="rp-head">
              <h2>{isArabic ? "بيانات التواصل للزائر" : "Visitor Contact Details"}</h2>
              <button type="button" className="rp-link" onClick={onEditContact || onBack}>
                {isArabic ? "تعديل البيانات" : "Edit Details"}
              </button>
            </div>

            <dl className="rp-contact">
              <div>
                <dt>{isArabic ? "الاسم بالكامل:" : "Full Name:"}</dt>
                <dd>{view.contact.fullName}</dd>
              </div>
              <div>
                <dt>{isArabic ? "البريد الإلكتروني:" : "Email:"}</dt>
                <dd>{view.contact.email}</dd>
              </div>
              <div>
                <dt>{isArabic ? "رقم الهاتف:" : "Mobile:"}</dt>
                <dd>{view.contact.mobile}</dd>
              </div>
              <div>
                <dt>{isArabic ? "الجنسية:" : "Nationality:"}</dt>
                <dd>{view.contact.nationality}</dd>
              </div>
            </dl>

            <h2 className="rp-question">
              {isArabic ? "كيف تفضّل الدفع في المتحف؟" : "How Would You Like to Pay at the Museum?"}
            </h2>
            <p className="rp-muted">
              {isArabic
                ? "اختر طريقة الدفع المفضلة لديك عند وصولك إلى شباك التذاكر بالمتحف."
                : "Choose your preferred payment method for when you arrive at the museum ticket counter."}
            </p>

            <div
              className="rp-methods"
              role="radiogroup"
              aria-label={isArabic ? "طريقة الدفع" : "Payment method"}
            >
              {PAYMENT_METHODS.map(({ id, title, titleAr, text, textAr, Icon }) => (
                <label key={id} className={`rp-method ${method === id ? "is-selected" : ""}`}>
                  <input
                    type="radio"
                    name="payment-method"
                    value={id}
                    checked={method === id}
                    onChange={() => setMethod(id)}
                  />
                  <span className="rp-radio" aria-hidden="true" />
                  <span className="rp-method-body">
                    <strong>{isArabic ? titleAr : title}</strong>
                    <small>{isArabic ? textAr : text}</small>
                  </span>
                  <Icon size={20} strokeWidth={1.6} className="rp-method-icon" aria-hidden="true" />
                </label>
              ))}
            </div>

            <div className="rp-banner">
              <ShieldCheck size={20} strokeWidth={1.6} aria-hidden="true" />
              <p>
                <strong>
                  {isArabic
                    ? "لا يتم جمع أي مدفوعات إلكترونية أو بيانات بطاقات على هذا الموقع."
                    : "No online payment or card details are collected on this website."}
                </strong>{" "}
                {isArabic
                  ? "ستدفع بنفسك في المتحف عند الوصول."
                  : "You will pay in person at the museum upon arrival."}
              </p>
            </div>

            <label className="rp-agree">
              <input
                type="checkbox"
                checked={agreed}
                onChange={(e) => setAgreed(e.target.checked)}
              />
              <span className="rp-check" aria-hidden="true">
                <Check size={14} strokeWidth={3} />
              </span>
              <span>
                {isArabic
                  ? "أؤكد أن جميع بيانات الزوار مطابقة لبطاقات هويتهم الرسمية، وأوافق على إرشادات الزيارة والحجز الخاصة بالمتحف."
                  : "I confirm that all visitor details match their official IDs and accept the museum visit & booking guidelines."}
              </span>
            </label>

            <div className="rp-actions">
              <button type="button" className="rp-btn ghost" onClick={onBack}>
                {isArabic ? "العودة إلى بيانات التواصل ←" : "← Back to Contact Details"}
              </button>
              <button
                type="button"
                className="rp-btn primary"
                onClick={handleConfirm}
                disabled={!agreed}
              >
                {isArabic ? "تأكيد الحجز ›" : "Confirm Booking ›"}
              </button>
            </div>
          </section>

          {/* ---------------- Booking summary ---------------- */}
          <aside className="rp-card rp-summary">
            <div className="rp-head">
              <h2>{isArabic ? "ملخص الحجز" : "Booking Summary"}</h2>
              <button type="button" className="rp-link" onClick={onEditBooking}>
                {isArabic ? "تعديل" : "Edit"}
              </button>
            </div>

            <dl>
              <SummaryRow Icon={Landmark} label={isArabic ? "المتحف" : "Museum"} value={view.museum} />
              <SummaryRow Icon={Calendar} label={isArabic ? "التاريخ" : "Date"} value={view.date} />
              <SummaryRow Icon={Clock} label={isArabic ? "الوقت" : "Time"} value={view.time} />
              <SummaryRow Icon={Ticket} label={isArabic ? "نوع التذكرة" : "Ticket Type"} value={view.ticketType} />
              <SummaryRow Icon={Users} label={isArabic ? "الزوار" : "Visitors"} value={view.visitors} />
              <SummaryRow label={isArabic ? "سعر التذكرة" : "Ticket Price"} value={`${view.currency} ${view.amount}`} />
              <SummaryRow
                label={isArabic ? "مكان الدفع" : "Payment Location"}
                value={isArabic ? "في المتحف" : "At Museum"}
                gold
              />
            </dl>

            <div className="rp-total">
              <span>{isArabic ? "المبلغ المستحق في المتحف" : "Due at Museum"}</span>
              <strong>
                {view.currency} {view.amount}
              </strong>
            </div>
          </aside>
        </main>
      </div>
    </div>
  );
}

function SummaryRow({ Icon, label, value, gold }) {
  return (
    <div className="rp-row">
      <dt>
        {Icon && <Icon size={18} strokeWidth={1.6} aria-hidden="true" />}
        {label}
      </dt>
      <dd className={gold ? "rp-gold" : ""}>{value}</dd>
    </div>
  );
}
