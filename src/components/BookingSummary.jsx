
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
  LANGUAGES,
  NATIONALITIES,
  CURRENCY,
} from "../data/bookingData";

import museums from "../data/museums";
import { useLanguage } from "../context/LanguageContext";
import "../styles/BookingSummary.css";

const EMPTY = "—";

const MISSING_AR = {
  Museum: "المتحف",
  Date: "التاريخ",
  Time: "الوقت",
  Language: "اللغة",
  Tickets: "التذاكر",
  "Maximum 30 people": "الحد الأقصى 30 شخصًا",
  "Maximum 10 people": "الحد الأقصى 10 أشخاص",
};

export default function BookingSummary({
  museum,
  date,
  time,
  typeId,
  language,
  showLanguage,
  visitorsText,
  total,
  nationality,
  missing = [],
  disabled,
  onContinue,
}) {
  const { language: siteLanguage } = useLanguage();
  const isArabic = siteLanguage === "AR";

  const selectedMuseum = museums.find((m) => m.name === museum);
  const selectedTicket = TICKET_TYPES.find((t) => t.id === typeId);
  const selectedTourLanguage = LANGUAGES.find((l) => l.id === language);
  const selectedNationality = NATIONALITIES.find(
    (n) => n.id === nationality
  );

  const ticketName = isArabic
    ? selectedTicket?.labelAr
    : selectedTicket?.label;

  const nationalityName = isArabic
    ? selectedNationality?.labelAr
    : selectedNationality?.label;

  const rows = [
    {
      icon: Landmark,
      label: isArabic ? "المتحف" : "Museum",
      value: museum
        ? isArabic
          ? selectedMuseum?.nameAr || museum
          : museum
        : "",
    },
    {
      icon: CalendarDays,
      label: isArabic ? "التاريخ" : "Date",
      value: date ? formatDate(date, siteLanguage) : "",
    },
    {
      icon: Clock,
      label: isArabic ? "الوقت" : "Time",
      value: time
        ? formatTimeRange(time, selectedTicket?.durationHours)
        : "",
    },
    {
      icon: Ticket,
      label: isArabic ? "نوع التذكرة" : "Ticket Type",
      value: ticketName || "",
    },
    ...(showLanguage
      ? [
          {
            icon: Languages,
            label: isArabic ? "اللغة" : "Language",
            value: language
              ? isArabic
                ? selectedTourLanguage?.labelAr || language
                : language
              : "",
          },
        ]
      : []),
    {
      icon: Users,
      label: isArabic ? "الزوار" : "Visitors",
      value: visitorsText || "",
    },
  ];

  const translatedMissing = missing.map((item) =>
    isArabic ? MISSING_AR[item] || item : item
  );

  return (
    <aside className="summary">
      <h2 className="summary__title">
        {isArabic ? "ملخص الحجز" : "Booking Summary"}
      </h2>

      <ul className="summary__rows">
        {rows.map(({ icon: Icon, label, value }) => (
          <li className="summary__row" key={label}>
            <Icon className="summary__icon" strokeWidth={1.6} />

            <span className="summary__label">{label}</span>

            <span
              className={`summary__value ${value ? "" : "is-empty"}`}
            >
              {value || EMPTY}
            </span>
          </li>
        ))}
      </ul>

      <div className="summary__bottom">
        {missing.length > 0 && (
          <p className="summary__hint">
            {isArabic ? "من فضلك راجع: " : "Please check: "}
            {translatedMissing.join(isArabic ? "، " : ", ")}
          </p>
        )}

        <div className="summary__total">
          <span>
            {isArabic
              ? `الإجمالي (${nationalityName})`
              : `${nationalityName} Total`}
          </span>

          <span>
            {CURRENCY[nationality]} {total}
          </span>
        </div>

        <button
          type="button"
          className="summary__btn"
          disabled={disabled}
          onClick={onContinue}
        >
          {isArabic ? "متابعة الحجز" : "Continue to Booking"}
          <ChevronRight strokeWidth={2.5} />
        </button>
      </div>
    </aside>
  );
}
