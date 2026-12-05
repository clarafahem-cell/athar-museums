
import { useState } from "react";
import { createBooking } from "../services/bookingService";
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
const COMPLETED_STORAGE_KEY = "atharCompletedBooking";

const API_TOUR_TYPES = {
  museum: "regular",
  robot: "robot",
  self: "self_guided",
};

const API_LANGUAGES = {
  English: "en",
  Arabic: "ar",
  Spanish: "es",
  Italian: "it",
};

const PAYMENT_ICONS = {
  card: CreditCard,
  cash: Banknote,
  wallet: Wallet,
  instapay: Landmark,
  apple_pay: Smartphone,
};

const PAYMENT_NAMES_AR = {
  cash: "نقدًا في المتحف",
  card: "بطاقة ائتمان أو خصم",
  wallet: "محفظة إلكترونية",
  instapay: "إنستا باي",
  apple_pay: "Apple Pay",
};

// وصف كل طريقة دفع
const PAYMENT_DESCRIPTIONS = {
  card: {
    EN: "Pay via POS terminal at the museum (Visa, Mastercard, Meeza).",
    AR: "ادفع باستخدام ماكينة الدفع داخل المتحف (Visa أو Mastercard أو Meeza).",
  },
  cash: {
    EN: "Pay in cash directly at the museum entrance desk.",
    AR: "ادفع نقدًا مباشرةً عند مكتب الدخول بالمتحف.",
  },
  apple_pay: {
    EN: "Tap to pay with Apple Pay at the museum POS counter.",
    AR: "استخدم Apple Pay للدفع عند ماكينة الدفع داخل المتحف.",
  },
  wallet: {
    EN: "Pay using your e-wallet on arrival at the museum.",
    AR: "ادفع باستخدام محفظتك الإلكترونية عند وصولك إلى المتحف.",
  },
  instapay: {
    EN: "Pay using InstaPay at the museum.",
    AR: "ادفع باستخدام إنستا باي في المتحف.",
  },
};

function readStored() {
  try {
    return JSON.parse(sessionStorage.getItem(STORAGE_KEY)) || null;
  } catch {
    return null;
  }
}

function toApiPhone(phoneCode, phone) {
  const code = String(phoneCode || "").replace(/\D/g, "");
  let number = String(phone || "").replace(/\D/g, "");

  if (number.startsWith("0")) {
    number = number.slice(1);
  }

  return `+${code}${number}`;
}

function translateMuseum(value, isArabic) {
  if (!isArabic || !value) return value || "-";

  const names = {
    "Grand Egyptian Museum": "المتحف المصري الكبير",
    "The Grand Egyptian Museum": "المتحف المصري الكبير",
    "The Egyptian Museum": "المتحف المصري",
    "National Museum of Egyptian Civilization":
      "المتحف القومي للحضارة المصرية",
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
    regular: "تذكرة متحف",
    robot: "جولة بالروبوت",
    self_guided: "جولة ذاتية",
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

function toView(stored, isArabic) {
  if (!stored) {
    return {
      contact: {
        fullName: "-",
        email: "-",
        mobile: "-",
        nationality: "-",
      },
      museum: "-",
      date: "-",
      time: "-",
      ticketType: "-",
      visitors: "-",
      currency: "",
      amount: "-",
    };
  }

  const d = stored.date
    ? new Date(`${stored.date}T00:00:00`)
    : null;

  const c = stored.contact || {};

  return {
    contact: {
      fullName: c.fullName || "-",
      email: c.email || "-",
      mobile: c.phone
        ? `${c.phoneCode || ""} ${c.phone}`.trim()
        : "-",
      nationality: c.nationality || "-",
    },

    museum: translateMuseum(stored.museum, isArabic),

    date:
      d && !Number.isNaN(d.getTime())
        ? d.toLocaleDateString(
            isArabic ? "ar-EG" : "en-GB",
            {
              day: "numeric",
              month: "short",
              year: "numeric",
            }
          )
        : "-",

    time: stored.timeLabel || "-",
    ticketType: translateTicketType(stored.type, isArabic),
    visitors: translateVisitors(
      stored.visitorsText || "-",
      isArabic
    ),
    currency: stored.currency || "",
    amount:
      stored.total !== undefined &&
      stored.total !== null
        ? Number(stored.total).toFixed(2)
        : "-",
  };
}

function getPaymentName(payment, isArabic) {
  if (isArabic) {
    return PAYMENT_NAMES_AR[payment.code] || payment.name;
  }

  return payment.name || payment.code;
}

function getPaymentDescription(payment, isArabic) {
  const language = isArabic ? "AR" : "EN";

  return (
    PAYMENT_DESCRIPTIONS[payment.code]?.[language] ||
    payment.description ||
    ""
  );
}

export default function ReviewPayment({
  onBack,
  onEditContact,
  onEditBooking,
  onNext,
}) {
  const { language } = useLanguage();
  const isArabic = language === "AR";

  const [storedBooking] = useState(() => readStored());

  const paymentMethods = Array.isArray(
    storedBooking?.paymentMethods
  )
    ? storedBooking.paymentMethods.filter(
        (item) => item?.code
      )
    : [];

  const [view] = useState(() =>
    toView(storedBooking, isArabic)
  );

  const [method, setMethod] = useState(() => {
    const savedMethod = storedBooking?.paymentMethod;

    if (
      savedMethod &&
      paymentMethods.some((item) => item.code === savedMethod)
    ) {
      return savedMethod;
    }

    return paymentMethods[0]?.code || "";
  });

  const [agreed, setAgreed] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");

  const handleConfirm = async () => {
    if (!agreed || submitting) return;

    const stored = readStored();

    if (!stored) {
      setSubmitError(
        isArabic
          ? "بيانات الحجز غير موجودة. من فضلك ابدئي الحجز من جديد."
          : "Booking data not found. Please restart your booking."
      );
      return;
    }

    const availableMethods = Array.isArray(
      stored.paymentMethods
    )
      ? stored.paymentMethods
      : [];

    const selectedMethodExists = availableMethods.some(
      (item) => item.code === method
    );

    if (!method || !selectedMethodExists) {
      setSubmitError(
        isArabic
          ? "طريقة الدفع غير متاحة حاليًا. ارجعي لصفحة الحجز وحاولي مرة أخرى."
          : "The selected payment method is unavailable. Please return to booking and try again."
      );
      return;
    }

    const contact = stored.contact || {};

    if (
      !stored.museumId ||
      !stored.date ||
      !stored.time ||
      !stored.typeId ||
      !API_TOUR_TYPES[stored.typeId] ||
      !contact.fullName ||
      !contact.email ||
      !contact.phone ||
      !contact.nationality
    ) {
      setSubmitError(
        isArabic
          ? "بعض بيانات الحجز أو التواصل ناقصة. راجعي البيانات وحاولي مرة أخرى."
          : "Some booking or contact details are missing. Please review your details."
      );
      return;
    }

    const requestData = {
      museumId: Number(stored.museumId),
      visitDate: stored.date,
      time: stored.time,
      tourType: API_TOUR_TYPES[stored.typeId],
      nationality: stored.apiNationality || stored.nationality,

      visitors: {
        adult: Number(stored.counts?.adult || 0),
        child: Number(stored.counts?.child || 0),
        student: Number(stored.counts?.student || 0),
      },

      // إرسال code القادم من الـ API كما هو
      paymentMethod: method,

      contact: {
        name: contact.fullName.trim(),
        email: contact.email.trim(),
        phone: toApiPhone(
          contact.phoneCode,
          contact.phone
        ),
        nationality: contact.nationality,
      },
    };

    if (stored.language) {
      requestData.tourLanguage =
        API_LANGUAGES[stored.language] || stored.language;
    }

    setSubmitting(true);
    setSubmitError("");

    try {
      const response = await createBooking(requestData);

      const completedBooking = {
        ...stored,
        paymentMethod: method,
        paymentLocation: "museum",
        apiResponse: response,
      };

      sessionStorage.setItem(
        COMPLETED_STORAGE_KEY,
        JSON.stringify(completedBooking)
      );

      sessionStorage.removeItem(STORAGE_KEY);
      localStorage.removeItem(STORAGE_KEY);
      localStorage.removeItem(COMPLETED_STORAGE_KEY);

      onNext?.();
    } catch (error) {
      console.error(
        "Create booking error:",
        error.response?.data || error
      );

      setSubmitError(
        error.response?.data?.message ||
          (isArabic
            ? "تعذر تسجيل الحجز. من فضلك حاولي مرة أخرى."
            : "Could not create your booking. Please try again.")
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className={`rp-page ${isArabic ? "rtl" : ""}`}
      dir={isArabic ? "rtl" : "ltr"}
    >
      <Navbar variant="booking" />

      <div className="rp-content">
        <h1 className="rp-title">
          {isArabic
            ? "مراجعة الحجز وتفضيلات الدفع"
            : "Review & Payment Preference"}
        </h1>

        <main className="rp-layout">
          <section className="rp-card rp-main">
            <div className="rp-head">
              <h2>
                {isArabic
                  ? "بيانات التواصل للزائر"
                  : "Visitor Contact Details"}
              </h2>

              <button
                type="button"
                className="rp-link"
                onClick={onEditContact || onBack}
              >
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
              {isArabic
                ? "كيف تفضّل الدفع في المتحف؟"
                : "How Would You Like to Pay at the Museum?"}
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
              {paymentMethods.map((payment) => {
                const Icon =
                  PAYMENT_ICONS[payment.code] || CreditCard;

                return (
                  <label
                    key={payment.code}
                    className={`rp-method ${
                      method === payment.code
                        ? "is-selected"
                        : ""
                    }`}
                  >
                    <input
                      type="radio"
                      name="payment-method"
                      value={payment.code}
                      checked={method === payment.code}
                      onChange={() => setMethod(payment.code)}
                    />

                    <span
                      className="rp-radio"
                      aria-hidden="true"
                    />

                    <span className="rp-method-body">
                      <strong>
                        {getPaymentName(payment, isArabic)}
                      </strong>

                      <small className="rp-method-description">
                        {getPaymentDescription(payment, isArabic)}
                      </small>
                    </span>

                    <Icon
                      size={20}
                      strokeWidth={1.6}
                      className="rp-method-icon"
                      aria-hidden="true"
                    />
                  </label>
                );
              })}
            </div>

            {paymentMethods.length === 0 && (
              <p className="rp-error" role="alert">
                {isArabic
                  ? "لا توجد طرق دفع متاحة من السيرفر. ارجعي لصفحة الحجز وحاولي مرة أخرى."
                  : "No payment methods are currently available. Please return to booking and try again."}
              </p>
            )}

            <div className="rp-banner">
              <ShieldCheck
                size={20}
                strokeWidth={1.6}
                aria-hidden="true"
              />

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

            {submitError && (
              <p className="rp-error" role="alert">
                {submitError}
              </p>
            )}

            <div className="rp-actions">
              <button
                type="button"
                className="rp-btn ghost"
                onClick={onBack}
                disabled={submitting}
              >
                {isArabic
                  ? "العودة إلى بيانات التواصل ←"
                  : "← Back to Contact Details"}
              </button>

              <button
                type="button"
                className="rp-btn primary"
                onClick={handleConfirm}
                disabled={
                  !agreed ||
                  submitting ||
                  paymentMethods.length === 0 ||
                  !method
                }
              >
                {submitting
                  ? isArabic
                    ? "جارٍ تسجيل الحجز..."
                    : "Creating Booking..."
                  : isArabic
                    ? "تأكيد الحجز ›"
                    : "Confirm Booking ›"}
              </button>
            </div>
          </section>

          <aside className="rp-card rp-summary">
            <div className="rp-head">
              <h2>{isArabic ? "ملخص الحجز" : "Booking Summary"}</h2>

              <button
                type="button"
                className="rp-link"
                onClick={onEditBooking}
              >
                {isArabic ? "تعديل" : "Edit"}
              </button>
            </div>

            <dl>
              <SummaryRow
                Icon={Landmark}
                label={isArabic ? "المتحف" : "Museum"}
                value={view.museum}
              />

              <SummaryRow
                Icon={Calendar}
                label={isArabic ? "التاريخ" : "Date"}
                value={view.date}
              />

              <SummaryRow
                Icon={Clock}
                label={isArabic ? "الوقت" : "Time"}
                value={view.time}
              />

              <SummaryRow
                Icon={Ticket}
                label={isArabic ? "نوع التذكرة" : "Ticket Type"}
                value={view.ticketType}
              />

              <SummaryRow
                Icon={Users}
                label={isArabic ? "الزوار" : "Visitors"}
                value={view.visitors}
              />

              <SummaryRow
                label={isArabic ? "سعر التذكرة" : "Ticket Price"}
                value={
                  view.amount === "-"
                    ? "-"
                    : `${view.currency} ${view.amount}`
                }
              />

              <SummaryRow
                label={isArabic ? "مكان الدفع" : "Payment Location"}
                value={isArabic ? "في المتحف" : "At Museum"}
                gold
              />
            </dl>

            <div className="rp-total">
              <span>
                {isArabic
                  ? "المبلغ المستحق في المتحف"
                  : "Due at Museum"}
              </span>

              <strong>
                {view.amount === "-"
                  ? "-"
                  : `${view.currency} ${view.amount}`}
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
        {Icon && (
          <Icon size={18} strokeWidth={1.6} aria-hidden="true" />
        )}
        {label}
      </dt>

      <dd className={gold ? "rp-gold" : ""}>{value}</dd>
    </div>
  );
}
