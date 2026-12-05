
import { useLanguage } from "../context/LanguageContext";
import "../styles/TotalPaidCard.css";
import { Ornament, Skyline } from "./PaymentIcons";

function TotalPaidCard({
  ticketPrice = 0,
  serviceFee = 0,
  total = 0,
  currency = "EGP",
}) {
  const { language } = useLanguage();
  const isArabic = language === "AR";

  const formatPrice = (amount) =>
    Number(amount || 0).toFixed(2);

  return (
    <aside className="total-paid">
      <h2 className="total-paid__title">
        {isArabic ? "إجمالي المدفوعات" : "Total Paid"}
      </h2>

      <Ornament className="total-paid__ornament" />

      <div className="total-paid__amount">
        <span className="total-paid__currency">{currency}</span>
        <span>{formatPrice(total)}</span>
      </div>

      <div className="total-paid__details">
        <div className="total-paid__row">
          <span>{isArabic ? "سعر التذاكر" : "Ticket Price"}</span>
          <span>{currency} {formatPrice(ticketPrice)}</span>
        </div>

        <div className="total-paid__row">
          <span>
            {isArabic ? "رسوم الخدمة (3%)" : "Service Fee (3%)"}
          </span>
          <span>{currency} {formatPrice(serviceFee)}</span>
        </div>
      </div>

      {/* QR area intentionally left empty until the backend provides the real app-download QR. */}

      <div className="total-paid__divider" />

      <div className="total-paid__row total-paid__final">
        <strong>{isArabic ? "الإجمالي" : "Total"}</strong>
        <strong>{currency} {formatPrice(total)}</strong>
      </div>

      <Skyline className="total-paid__skyline" />
    </aside>
  );
}

export default TotalPaidCard;
