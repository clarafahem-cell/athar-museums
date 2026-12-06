import {
  CalendarDays,
  Clock,
  Ticket,
  Users,
  Languages,
  ChevronRight,
  Landmark,
} from "lucide-react";

import {
  formatDate,
  formatTimeRange,
  TICKET_TYPES,
} from "../data/bookingData";

import { useLanguage } from "../context/LanguageContext";
import "../styles/BookingSummary.css";

const EMPTY = "—";

const MISSING_TRANSLATIONS = {
  AR: {
    Museum: "المتحف",
    Date: "التاريخ",
    Time: "الوقت",
    Language: "اللغة",
    Tickets: "التذاكر",
    "Booking data": "بيانات الحجز",
    "Ticket prices": "أسعار التذاكر",
    "Booking capacity": "سعة الحجز",
    "Nationality data": "بيانات الجنسيات",
    "Available nationality": "الجنسية المتاحة",
  },
  ES: {
    Museum: "Museo",
    Date: "Fecha",
    Time: "Hora",
    Language: "Idioma",
    Tickets: "Entradas",
    "Booking data": "Datos de la reserva",
    "Ticket prices": "Precios de las entradas",
    "Booking capacity": "Capacidad de reserva",
    "Nationality data": "Datos de nacionalidad",
    "Available nationality": "Nacionalidad disponible",
  },
  IT: {
    Museum: "Museo",
    Date: "Data",
    Time: "Orario",
    Language: "Lingua",
    Tickets: "Biglietti",
    "Booking data": "Dati della prenotazione",
    "Ticket prices": "Prezzi dei biglietti",
    "Booking capacity": "Capacità di prenotazione",
    "Nationality data": "Dati sulla nazionalità",
    "Available nationality": "Nazionalità disponibile",
  },
};

const TRANSLATIONS = {
  EN: {
    museum: "Museum",
    date: "Date",
    time: "Time",
    ticketType: "Ticket Type",
    language: "Language",
    visitors: "Visitors",
    title: "Booking Summary",
    pleaseCheck: "Please check: ",
    total: (nationality) => `${nationality} Total`,
    continue: "Continue to Booking",
    missingSeparator: ", ",
  },
  AR: {
    museum: "المتحف",
    date: "التاريخ",
    time: "الوقت",
    ticketType: "نوع التذكرة",
    language: "اللغة",
    visitors: "الزوار",
    title: "ملخص الحجز",
    pleaseCheck: "من فضلك راجع: ",
    total: (nationality) => `الإجمالي (${nationality})`,
    missingSeparator: "، ",
  },
  ES: {
    museum: "Museo",
    date: "Fecha",
    time: "Hora",
    ticketType: "Tipo de entrada",
    language: "Idioma",
    visitors: "Visitantes",
    title: "Resumen de la reserva",
    pleaseCheck: "Por favor, revisa: ",
    total: (nationality) => `Total (${nationality})`,
    continue: "Continuar con la reserva",
    missingSeparator: ", ",
  },
  IT: {
    museum: "Museo",
    date: "Data",
    time: "Orario",
    ticketType: "Tipo di biglietto",
    language: "Lingua",
    visitors: "Visitatori",
    title: "Riepilogo della prenotazione",
    pleaseCheck: "Controlla: ",
    total: (nationality) => `Totale (${nationality})`,
    continue: "Continua con la prenotazione",
    missingSeparator: ", ",
  },
};

export default function BookingSummary({
  museum,
  date,
  time,
  typeId,
  language,
  languageLabel,
  showLanguage,
  visitorsText,
  total,
  currency,
  nationality,
  nationalityLabel,
  missing = [],
  disabled,
  onContinue,
}) {
  const { language: siteLanguage } = useLanguage();

  const t = TRANSLATIONS[siteLanguage] || TRANSLATIONS.EN;

  const selectedTicket = TICKET_TYPES.find(
    (ticket) => ticket.id === typeId
  );

  const ticketName =
    siteLanguage === "AR"
      ? selectedTicket?.labelAr
      : siteLanguage === "ES"
        ? selectedTicket?.labelEs
        : siteLanguage === "IT"
          ? selectedTicket?.labelIt
          : selectedTicket?.label;

  const nationalityName = nationalityLabel || nationality || "";

  const rows = [
    {
      icon: Landmark,
      label: t.museum,
      value: museum || "",
    },
    {
      icon: CalendarDays,
      label: t.date,
      value: date ? formatDate(date, siteLanguage) : "",
    },
    {
      icon: Clock,
      label: t.time,
      value: time
        ? formatTimeRange(time, selectedTicket?.durationHours)
        : "",
    },
    {
      icon: Ticket,
      label: t.ticketType,
      value: ticketName || "",
    },
    ...(showLanguage
      ? [
          {
            icon: Languages,
            label: t.language,
            value: language
              ? languageLabel || language
              : "",
          },
        ]
      : []),
    {
      icon: Users,
      label: t.visitors,
      value: visitorsText || "",
    },
  ];

  const missingTranslations =
    MISSING_TRANSLATIONS[siteLanguage] || {};

  const translatedMissing = missing.map((item) =>
    missingTranslations[item] || item
  );

  return (
    <aside className="summary">
      <h2 className="summary__title">
        {t.title}
      </h2>

      <ul className="summary__rows">
        {rows.map(({ icon: Icon, label, value }) => (
          <li className="summary__row" key={label}>
            <Icon
              className="summary__icon"
              strokeWidth={1.6}
            />

            <span className="summary__label">
              {label}
            </span>

            <span
              className={`summary__value ${
                value ? "" : "is-empty"
              }`}
            >
              {value || EMPTY}
            </span>
          </li>
        ))}
      </ul>

      <div className="summary__bottom">
        {missing.length > 0 && (
          <p className="summary__hint">
            {t.pleaseCheck}
            {translatedMissing.join(t.missingSeparator)}
          </p>
        )}

        <div className="summary__total">
          <span>
            {t.total(nationalityName)}
          </span>

          <span>
            {currency || ""} {total}
          </span>
        </div>

        <button
          type="button"
          className="summary__btn"
          disabled={disabled}
          onClick={onContinue}
        >
          {t.continue}
          <ChevronRight strokeWidth={2.5} />
        </button>
      </div>
    </aside>
  );
}