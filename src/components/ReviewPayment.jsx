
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

const TEXT = {
  EN: {
    pageTitle: "Review & Payment Preference",
    contactTitle: "Visitor Contact Details",
    editDetails: "Edit Details",
    fullName: "Full Name:",
    email: "Email:",
    mobile: "Mobile:",
    nationality: "Nationality:",
    paymentQuestion: "How Would You Like to Pay at the Museum?",
    paymentHint:
      "Choose your preferred payment method for when you arrive at the museum ticket counter.",
    paymentMethod: "Payment method",
    noPaymentMethods:
      "No payment methods are currently available. Please return to booking and try again.",
    noOnlinePayment:
      "No online payment or card details are collected on this website.",
    payInPerson:
      "You will pay in person at the museum upon arrival.",
    agreement:
      "I confirm that all visitor details match their official IDs and accept the museum visit & booking guidelines.",
    back: "← Back to Contact Details",
    confirm: "Confirm Booking ›",
    creating: "Creating Booking...",
    summary: "Booking Summary",
    edit: "Edit",
    museum: "Museum",
    date: "Date",
    time: "Time",
    ticketType: "Ticket Type",
    visitors: "Visitors",
    ticketPrice: "Ticket Price",
    paymentLocation: "Payment Location",
    atMuseum: "At Museum",
    dueAtMuseum: "Due at Museum",
    missingBooking:
      "Booking data not found. Please restart your booking.",
    unavailablePayment:
      "The selected payment method is unavailable. Please return to booking and try again.",
    missingDetails:
      "Some booking or contact details are missing. Please review your details.",
    bookingError:
      "Could not create your booking. Please try again.",
    paymentNames: {
      cash: "Cash",
      card: "Credit or Debit Card",
      wallet: "E-Wallet",
      instapay: "InstaPay",
      apple_pay: "Apple Pay",
    },
    paymentDescriptions: {
      card: "Pay via POS terminal at the museum (Visa, Mastercard, Meeza).",
      cash: "Pay in cash directly at the museum entrance desk.",
      apple_pay: "Tap to pay with Apple Pay at the museum POS counter.",
      wallet: "Pay using your e-wallet on arrival at the museum.",
      instapay: "Pay using InstaPay at the museum.",
    },
    ticketTypes: {
      "Museum Ticket": "Museum Ticket",
      "Robot Tour": "Robot Tour",
      "Self Guided Tour": "Self Guided Tour",
      regular: "Museum Ticket",
      robot: "Robot Tour",
      self_guided: "Self Guided Tour",
    },
  },

  AR: {
    pageTitle: "مراجعة الحجز وتفضيلات الدفع",
    contactTitle: "بيانات التواصل للزائر",
    editDetails: "تعديل البيانات",
    fullName: "الاسم بالكامل:",
    email: "البريد الإلكتروني:",
    mobile: "رقم الهاتف:",
    nationality: "الجنسية:",
    paymentQuestion: "كيف تفضّل الدفع في المتحف؟",
    paymentHint:
      "اختر طريقة الدفع المفضلة لديك عند وصولك إلى شباك التذاكر بالمتحف.",
    paymentMethod: "طريقة الدفع",
    noPaymentMethods:
      "لا توجد طرق دفع متاحة من السيرفر. ارجعي لصفحة الحجز وحاولي مرة أخرى.",
    noOnlinePayment:
      "لا يتم جمع أي مدفوعات إلكترونية أو بيانات بطاقات على هذا الموقع.",
    payInPerson: "ستدفع بنفسك في المتحف عند الوصول.",
    agreement:
      "أؤكد أن جميع بيانات الزوار مطابقة لبطاقات هويتهم الرسمية، وأوافق على إرشادات الزيارة والحجز الخاصة بالمتحف.",
    back: "العودة إلى بيانات التواصل ←",
    confirm: "تأكيد الحجز ›",
    creating: "جارٍ تسجيل الحجز...",
    summary: "ملخص الحجز",
    edit: "تعديل",
    museum: "المتحف",
    date: "التاريخ",
    time: "الوقت",
    ticketType: "نوع التذكرة",
    visitors: "الزوار",
    ticketPrice: "سعر التذكرة",
    paymentLocation: "مكان الدفع",
    atMuseum: "في المتحف",
    dueAtMuseum: "المبلغ المستحق في المتحف",
    missingBooking:
      "بيانات الحجز غير موجودة. من فضلك ابدئي الحجز من جديد.",
    unavailablePayment:
      "طريقة الدفع غير متاحة حاليًا. ارجعي لصفحة الحجز وحاولي مرة أخرى.",
    missingDetails:
      "بعض بيانات الحجز أو التواصل ناقصة. راجعي البيانات وحاولي مرة أخرى.",
    bookingError: "تعذر تسجيل الحجز. من فضلك حاولي مرة أخرى.",
    paymentNames: {
      cash: "نقدًا في المتحف",
      card: "بطاقة ائتمان أو خصم",
      wallet: "محفظة إلكترونية",
      instapay: "إنستا باي",
      apple_pay: "Apple Pay",
    },
    paymentDescriptions: {
      card: "ادفع باستخدام ماكينة الدفع داخل المتحف (Visa أو Mastercard أو Meeza).",
      cash: "ادفع نقدًا مباشرةً عند مكتب الدخول بالمتحف.",
      apple_pay: "استخدم Apple Pay للدفع عند ماكينة الدفع داخل المتحف.",
      wallet: "ادفع باستخدام محفظتك الإلكترونية عند وصولك إلى المتحف.",
      instapay: "ادفع باستخدام إنستا باي في المتحف.",
    },
    ticketTypes: {
      "Museum Ticket": "تذكرة متحف",
      "Robot Tour": "جولة بالروبوت",
      "Self Guided Tour": "جولة ذاتية",
      regular: "تذكرة متحف",
      robot: "جولة بالروبوت",
      self_guided: "جولة ذاتية",
    },
  },

  ES: {
    pageTitle: "Revisión y preferencias de pago",
    contactTitle: "Datos de contacto del visitante",
    editDetails: "Editar datos",
    fullName: "Nombre completo:",
    email: "Correo electrónico:",
    mobile: "Teléfono móvil:",
    nationality: "Nacionalidad:",
    paymentQuestion: "¿Cómo prefieres pagar en el museo?",
    paymentHint:
      "Elige tu método de pago preferido para cuando llegues a la taquilla del museo.",
    paymentMethod: "Método de pago",
    noPaymentMethods:
      "No hay métodos de pago disponibles. Vuelve a la página de reserva e inténtalo de nuevo.",
    noOnlinePayment:
      "Este sitio web no recopila pagos en línea ni datos de tarjetas.",
    payInPerson: "Realizarás el pago en persona al llegar al museo.",
    agreement:
      "Confirmo que todos los datos de los visitantes coinciden con sus documentos de identidad oficiales y acepto las normas de visita y reserva del museo.",
    back: "← Volver a los datos de contacto",
    confirm: "Confirmar reserva ›",
    creating: "Creando reserva...",
    summary: "Resumen de la reserva",
    edit: "Editar",
    museum: "Museo",
    date: "Fecha",
    time: "Hora",
    ticketType: "Tipo de entrada",
    visitors: "Visitantes",
    ticketPrice: "Precio de la entrada",
    paymentLocation: "Lugar de pago",
    atMuseum: "En el museo",
    dueAtMuseum: "Importe a pagar en el museo",
    missingBooking:
      "No se encontraron los datos de la reserva. Por favor, inicia la reserva de nuevo.",
    unavailablePayment:
      "El método de pago seleccionado no está disponible. Vuelve a la página de reserva e inténtalo de nuevo.",
    missingDetails:
      "Faltan algunos datos de la reserva o de contacto. Revisa los datos e inténtalo de nuevo.",
    bookingError:
      "No se pudo crear la reserva. Inténtalo de nuevo.",
    paymentNames: {
      cash: "Efectivo",
      card: "Tarjeta de crédito o débito",
      wallet: "Monedero electrónico",
      instapay: "InstaPay",
      apple_pay: "Apple Pay",
    },
    paymentDescriptions: {
      card: "Paga con un terminal POS en el museo (Visa, Mastercard o Meeza).",
      cash: "Paga en efectivo directamente en el mostrador de entrada del museo.",
      apple_pay: "Paga con Apple Pay en el terminal POS del museo.",
      wallet: "Paga con tu monedero electrónico al llegar al museo.",
      instapay: "Paga con InstaPay en el museo.",
    },
    ticketTypes: {
      "Museum Ticket": "Entrada al museo",
      "Robot Tour": "Visita con robot",
      "Self Guided Tour": "Visita autoguiada",
      regular: "Entrada al museo",
      robot: "Visita con robot",
      self_guided: "Visita autoguiada",
    },
  },

  IT: {
    pageTitle: "Riepilogo e preferenze di pagamento",
    contactTitle: "Dati di contatto del visitatore",
    editDetails: "Modifica dati",
    fullName: "Nome completo:",
    email: "Email:",
    mobile: "Cellulare:",
    nationality: "Nazionalità:",
    paymentQuestion: "Come preferisci pagare al museo?",
    paymentHint:
      "Scegli il metodo di pagamento che preferisci utilizzare quando arrivi alla biglietteria del museo.",
    paymentMethod: "Metodo di pagamento",
    noPaymentMethods:
      "Non sono disponibili metodi di pagamento. Torna alla pagina di prenotazione e riprova.",
    noOnlinePayment:
      "Questo sito non raccoglie pagamenti online né dati delle carte.",
    payInPerson: "Effettuerai il pagamento di persona all'arrivo al museo.",
    agreement:
      "Confermo che tutti i dati dei visitatori corrispondono ai documenti d'identità ufficiali e accetto le regole di visita e prenotazione del museo.",
    back: "← Torna ai dati di contatto",
    confirm: "Conferma prenotazione ›",
    creating: "Creazione della prenotazione...",
    summary: "Riepilogo della prenotazione",
    edit: "Modifica",
    museum: "Museo",
    date: "Data",
    time: "Orario",
    ticketType: "Tipo di biglietto",
    visitors: "Visitatori",
    ticketPrice: "Prezzo del biglietto",
    paymentLocation: "Luogo di pagamento",
    atMuseum: "Al museo",
    dueAtMuseum: "Importo da pagare al museo",
    missingBooking:
      "Dati della prenotazione non trovati. Per favore, ricomincia la prenotazione.",
    unavailablePayment:
      "Il metodo di pagamento selezionato non è disponibile. Torna alla pagina di prenotazione e riprova.",
    missingDetails:
      "Mancano alcuni dati della prenotazione o di contatto. Controlla i dati e riprova.",
    bookingError:
      "Impossibile creare la prenotazione. Riprova.",
    paymentNames: {
      cash: "Contanti",
      card: "Carta di credito o debito",
      wallet: "Portafoglio elettronico",
      instapay: "InstaPay",
      apple_pay: "Apple Pay",
    },
    paymentDescriptions: {
      card: "Paga tramite POS al museo (Visa, Mastercard o Meeza).",
      cash: "Paga in contanti direttamente alla biglietteria del museo.",
      apple_pay: "Paga con Apple Pay al terminale POS del museo.",
      wallet: "Paga con il tuo portafoglio elettronico all'arrivo al museo.",
      instapay: "Paga con InstaPay al museo.",
    },
    ticketTypes: {
      "Museum Ticket": "Biglietto del museo",
      "Robot Tour": "Visita con robot",
      "Self Guided Tour": "Visita autonoma",
      regular: "Biglietto del museo",
      robot: "Visita con robot",
      self_guided: "Visita autonoma",
    },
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

function translateTicketType(value, t) {
  if (!value) return "-";
  return t.ticketTypes[value] || value;
}

function translateVisitors(value, language) {
  if (!value || value === "-") return value || "-";

  if (language === "AR") {
    return value
      .replace(/\bAdults?\b/gi, "بالغين")
      .replace(/\bChildren\b/gi, "أطفال")
      .replace(/\bChild\b/gi, "طفل")
      .replace(/\bStudents?\b/gi, "طلاب")
      .replace(/,\s*/g, "، ");
  }

  if (language === "ES") {
    return value
      .replace(/\bAdults?\b/gi, "Adultos")
      .replace(/\bChildren\b/gi, "Niños")
      .replace(/\bChild\b/gi, "Niño")
      .replace(/\bStudents?\b/gi, "Estudiantes");
  }

  if (language === "IT") {
    return value
      .replace(/\bAdults?\b/gi, "Adulti")
      .replace(/\bChildren\b/gi, "Bambini")
      .replace(/\bChild\b/gi, "Bambino")
      .replace(/\bStudents?\b/gi, "Studenti");
  }

  return value;
}

function toView(stored, language, t) {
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

  const dateLocales = {
    EN: "en-GB",
    AR: "ar-EG",
    ES: "es-ES",
    IT: "it-IT",
  };

  return {
    contact: {
      fullName: c.fullName || "-",
      email: c.email || "-",
      mobile: c.phone
        ? `${c.phoneCode || ""} ${c.phone}`.trim()
        : "-",
      nationality: c.nationality || "-",
    },

    museum: translateMuseum(stored.museum, language === "AR"),

    date:
      d && !Number.isNaN(d.getTime())
        ? d.toLocaleDateString(dateLocales[language] || "en-GB", {
            day: "numeric",
            month: "short",
            year: "numeric",
          })
        : "-",

    time: stored.timeLabel || "-",
    ticketType: translateTicketType(stored.type, t),
    visitors: translateVisitors(stored.visitorsText || "-", language),
    currency: stored.currency || "",
    amount:
      stored.total !== undefined && stored.total !== null
        ? Number(stored.total).toFixed(2)
        : "-",
  };
}

function getPaymentName(payment, t) {
  return t.paymentNames[payment.code] || payment.name || payment.code;
}

function getPaymentDescription(payment, t) {
  return (
    t.paymentDescriptions[payment.code] ||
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
  const currentLanguage = TEXT[language] ? language : "EN";
  const t = TEXT[currentLanguage];
  const isArabic = currentLanguage === "AR";

  const [storedBooking] = useState(() => readStored());

  const paymentMethods = Array.isArray(
    storedBooking?.paymentMethods
  )
    ? storedBooking.paymentMethods.filter((item) => item?.code)
    : [];

  const [view] = useState(() =>
    toView(storedBooking, currentLanguage, t)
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
      setSubmitError(t.missingBooking);
      return;
    }

    const availableMethods = Array.isArray(stored.paymentMethods)
      ? stored.paymentMethods
      : [];

    const selectedMethodExists = availableMethods.some(
      (item) => item.code === method
    );

    if (!method || !selectedMethodExists) {
      setSubmitError(t.unavailablePayment);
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
      setSubmitError(t.missingDetails);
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
        phone: toApiPhone(contact.phoneCode, contact.phone),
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
        error.response?.data?.message || t.bookingError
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
        <h1 className="rp-title">{t.pageTitle}</h1>

        <main className="rp-layout">
          <section className="rp-card rp-main">
            <div className="rp-head">
              <h2>{t.contactTitle}</h2>

              <button
                type="button"
                className="rp-link"
                onClick={onEditContact || onBack}
              >
                {t.editDetails}
              </button>
            </div>

            <dl className="rp-contact">
              <div>
                <dt>{t.fullName}</dt>
                <dd>{view.contact.fullName}</dd>
              </div>

              <div>
                <dt>{t.email}</dt>
                <dd>{view.contact.email}</dd>
              </div>

              <div>
                <dt>{t.mobile}</dt>
                <dd>{view.contact.mobile}</dd>
              </div>

              <div>
                <dt>{t.nationality}</dt>
                <dd>{view.contact.nationality}</dd>
              </div>
            </dl>

            <h2 className="rp-question">{t.paymentQuestion}</h2>

            <p className="rp-muted">{t.paymentHint}</p>

            <div
              className="rp-methods"
              role="radiogroup"
              aria-label={t.paymentMethod}
            >
              {paymentMethods.map((payment) => {
                const Icon =
                  PAYMENT_ICONS[payment.code] || CreditCard;

                return (
                  <label
                    key={payment.code}
                    className={`rp-method ${
                      method === payment.code ? "is-selected" : ""
                    }`}
                  >
                    <input
                      type="radio"
                      name="payment-method"
                      value={payment.code}
                      checked={method === payment.code}
                      onChange={() => setMethod(payment.code)}
                    />

                    <span className="rp-radio" aria-hidden="true" />

                    <span className="rp-method-body">
                      <strong>{getPaymentName(payment, t)}</strong>

                      <small className="rp-method-description">
                        {getPaymentDescription(payment, t)}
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
                {t.noPaymentMethods}
              </p>
            )}

            <div className="rp-banner">
              <ShieldCheck
                size={20}
                strokeWidth={1.6}
                aria-hidden="true"
              />

              <p>
                <strong>{t.noOnlinePayment}</strong>{" "}
                {t.payInPerson}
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

              <span>{t.agreement}</span>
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
                {t.back}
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
                {submitting ? t.creating : t.confirm}
              </button>
            </div>
          </section>

          <aside className="rp-card rp-summary">
            <div className="rp-head">
              <h2>{t.summary}</h2>

              <button
                type="button"
                className="rp-link"
                onClick={onEditBooking}
              >
                {t.edit}
              </button>
            </div>

            <dl>
              <SummaryRow
                Icon={Landmark}
                label={t.museum}
                value={view.museum}
              />

              <SummaryRow
                Icon={Calendar}
                label={t.date}
                value={view.date}
              />

              <SummaryRow
                Icon={Clock}
                label={t.time}
                value={view.time}
              />

              <SummaryRow
                Icon={Ticket}
                label={t.ticketType}
                value={view.ticketType}
              />

              <SummaryRow
                Icon={Users}
                label={t.visitors}
                value={view.visitors}
              />

              <SummaryRow
                label={t.ticketPrice}
                value={
                  view.amount === "-"
                    ? "-"
                    : `${view.currency} ${view.amount}`
                }
              />

              <SummaryRow
                label={t.paymentLocation}
                value={t.atMuseum}
                gold
              />
            </dl>

            <div className="rp-total">
              <span>{t.dueAtMuseum}</span>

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
