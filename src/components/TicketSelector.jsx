
import { Info, Minus, Plus } from "lucide-react";
import {
  NATIONALITIES,
  PRICES,
  CURRENCY,
  VISITOR_TYPES,
} from "../data/bookingData";
import { useLanguage } from "../context/LanguageContext";
import "../styles/TicketSelector.css";

export default function TicketSelector({
  typeId = "museum",
  nationality,
  onNationalityChange,
  counts,
  onCountChange,
  onViewDiscounts,
}) {
  const { language } = useLanguage();
  const isArabic = language === "AR";

  const prices = PRICES[typeId][nationality];
  const currency = CURRENCY[nationality];

  return (
    <div className="ticket-select">
      <div className="ticket-select__top">
        <h2 className="ticket-select__title">
          {isArabic ? "اختر التذاكر" : "Select Ticket"}
        </h2>

        <div
          className="ticket-select__nat"
          role="radiogroup"
          aria-label={isArabic ? "الجنسية" : "Nationality"}
        >
          {NATIONALITIES.map((n) => (
            <button
              key={n.id}
              type="button"
              role="radio"
              aria-checked={nationality === n.id}
              className={`ticket-select__pill ${
                nationality === n.id ? "is-selected" : ""
              }`}
              onClick={() => onNationalityChange(n.id)}
            >
              {isArabic ? n.labelAr : n.label}
            </button>
          ))}
        </div>

        <button
          type="button"
          className="ticket-select__link"
          onClick={onViewDiscounts}
        >
          {isArabic
            ? "عرض الخصومات والدخول المجاني"
            : "View Discounts & Free Admission"}
        </button>
      </div>

      <div className="ticket-select__cards">
        {VISITOR_TYPES.map((v) => {
          const count = counts[v.id];
          const visitorLabel = isArabic ? v.labelAr : v.label;
          const visitorHint = isArabic ? v.hintAr : v.hint;

          return (
            <div className="ticket-card" key={v.id}>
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
                  {currency} {prices[v.id]}
                </div>
              </div>

              <div className="ticket-card__counter">
                <button
                  type="button"
                  className="ticket-card__btn"
                  aria-label={
                    isArabic
                      ? `إزالة تذكرة ${visitorLabel}`
                      : `Remove one ${v.label}`
                  }
                  disabled={count === 0}
                  onClick={() =>
                    onCountChange(v.id, Math.max(0, count - 1))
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
                  aria-label={
                    isArabic
                      ? `إضافة تذكرة ${visitorLabel}`
                      : `Add one ${v.label}`
                  }
                  onClick={() => onCountChange(v.id, count + 1)}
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
