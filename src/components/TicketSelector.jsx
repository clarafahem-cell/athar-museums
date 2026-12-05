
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

  const apiNationality = getApiNationalityCode(nationality);
  const prices = priceTable?.[apiNationality] || {};
  const currency =
    currencies?.[apiNationality] || prices.currency || "";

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
          {isArabic
            ? "عرض الخصومات والدخول المجاني"
            : "View Discounts & Free Admission"}
        </button>
      </div>

      <div className="ticket-select__cards">
        {VISITOR_TYPES.map((visitor) => {
          const count = counts[visitor.id] || 0;
          const visitorLabel = isArabic
            ? visitor.labelAr
            : visitor.label;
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
                  aria-label={
                    isArabic
                      ? `إزالة تذكرة ${visitorLabel}`
                      : `Remove one ${visitor.label}`
                  }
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
                  aria-label={
                    isArabic
                      ? `إضافة تذكرة ${visitorLabel}`
                      : `Add one ${visitor.label}`
                  }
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
