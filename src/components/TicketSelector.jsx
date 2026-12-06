import { Info, Minus, Plus } from "lucide-react";
import { VISITOR_TYPES } from "../data/bookingData";
import { useLanguage } from "../context/LanguageContext";
import "../styles/TicketSelector.css";

const getApiNationalityCode = (nationality) => {
  return nationality === "other" ? "foreigner" : nationality;
};

export default function TicketSelector({
  typeId = "museum",
  nationality,
  onNationalityChange,
  counts,
  onCountChange,
  onViewDiscounts,
  priceTable = {},
  currencies = {},
  nationalities = [],
}) {
  const { language } = useLanguage();
  const isArabic = language === "AR";

  const translations = {
    EN: {
      selectTicket: "Select Ticket",
      nationality: "Nationality",
      discounts: "View Discounts & Free Admission",
      remove: (label) => `Remove one ${label}`,
      add: (label) => `Add one ${label}`,
      visitors: {
        adult: "Adult",
        child: "Child",
        student: "Student",
      },
    },
    AR: {
      selectTicket: "اختر التذاكر",
      nationality: "الجنسية",
      discounts: "عرض الخصومات والدخول المجاني",
      remove: (label) => `إزالة تذكرة ${label}`,
      add: (label) => `إضافة تذكرة ${label}`,
      visitors: {
        adult: "بالغ",
        child: "طفل",
        student: "طالب",
      },
    },
    ES: {
      selectTicket: "Selecciona las entradas",
      nationality: "Nacionalidad",
      discounts: "Ver descuentos y entrada gratuita",
      remove: (label) => `Eliminar una entrada de ${label}`,
      add: (label) => `Añadir una entrada de ${label}`,
      visitors: {
        adult: "Adulto",
        child: "Niño",
        student: "Estudiante",
      },
    },
    IT: {
      selectTicket: "Seleziona i biglietti",
      nationality: "Nazionalità",
      discounts: "Visualizza sconti e ingresso gratuito",
      remove: (label) => `Rimuovi un biglietto ${label}`,
      add: (label) => `Aggiungi un biglietto ${label}`,
      visitors: {
        adult: "Adulto",
        child: "Bambino",
        student: "Studente",
      },
    },
  };

  const t = translations[language] || translations.EN;

  const apiNationality = getApiNationalityCode(nationality);
  const prices = priceTable?.[apiNationality] || {};
  const currency =
    currencies?.[apiNationality] || prices.currency || "";

  return (
    <div className="ticket-select">
      <div className="ticket-select__top">
        <h2 className="ticket-select__title">
          {t.selectTicket}
        </h2>

        <div
          className="ticket-select__nat"
          role="radiogroup"
          aria-label={t.nationality}
        >
          {nationalities.map((item) => {
            const apiCode = item.code || item.id;
            const nationalityId =
              apiCode === "foreigner" ? "other" : apiCode;

            const label = isArabic
              ? item.nameAr || item.name
              : item.name || item.label;

            return (
              <button
                key={apiCode}
                type="button"
                role="radio"
                aria-checked={nationality === nationalityId}
                className={`ticket-select__pill ${
                  nationality === nationalityId ? "is-selected" : ""
                }`}
                onClick={() => onNationalityChange(nationalityId)}
              >
                {label}
              </button>
            );
          })}
        </div>

        <button
          type="button"
          className="ticket-select__link"
          onClick={onViewDiscounts}
        >
          {t.discounts}
        </button>
      </div>

      <div className="ticket-select__cards">
        {VISITOR_TYPES.map((visitor) => {
          const count = counts[visitor.id] || 0;

          const visitorLabel = isArabic
            ? visitor.labelAr
            : t.visitors[visitor.id] || visitor.label;

          const visitorHint = isArabic
            ? visitor.hintAr
            : visitor.hint;

          const price = prices[visitor.id];

          return (
            <div className="ticket-card" key={visitor.id}>
              <div className="ticket-card__info-col">
                <div className="ticket-card__header">
                  <span className="ticket-card__title">
                    {visitorLabel}
                  </span>

                  <span
                    className="ticket-card__info"
                    tabIndex={0}
                    aria-label={visitorHint}
                  >
                    <Info strokeWidth={1.8} />
                    <span className="ticket-card__tip">
                      {visitorHint}
                    </span>
                  </span>
                </div>

                <div className="ticket-card__price">
                  {price !== undefined && price !== null
                    ? `${currency} ${price}`
                    : "—"}
                </div>
              </div>

              <div className="ticket-card__counter">
                <button
                  type="button"
                  className="ticket-card__btn"
                  aria-label={t.remove(visitorLabel)}
                  disabled={count === 0}
                  onClick={() =>
                    onCountChange(
                      visitor.id,
                      Math.max(0, count - 1)
                    )
                  }
                >
                  <Minus strokeWidth={2.5} />
                </button>

                <span
                  className={`ticket-card__count ${
                    count > 0 ? "is-active" : ""
                  }`}
                >
                  {count}
                </span>

                <button
                  type="button"
                  className="ticket-card__btn"
                  aria-label={t.add(visitorLabel)}
                  onClick={() =>
                    onCountChange(visitor.id, count + 1)
                  }
                >
                  <Plus strokeWidth={2.5} />
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}