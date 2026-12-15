import { useLanguage } from "../context/LanguageContext";
import "../styles/TotalPaidCard.css";
import { Ornament, Skyline } from "./PaymentIcons";

const TEXT = {
  EN: {
    title: "Due at Museum",
    ticketPrice: "Ticket Price",
    serviceFee: "Service Fee (3%)",
    total: "Total",
  },

  AR: {
    title: "المبلغ المستحق في المتحف",
    ticketPrice: "سعر التذاكر",
    serviceFee: "رسوم الخدمة (3%)",
    total: "الإجمالي",
  },

  ES: {
    title: "A pagar en el museo",
    ticketPrice: "Precio de las entradas",
    serviceFee: "Tarifa de servicio (3%)",
    total: "Total",
  },

  IT: {
    title: "Da pagare al museo",
    ticketPrice: "Prezzo dei biglietti",
    serviceFee: "Commissione di servizio (3%)",
    total: "Totale",
  },
};

function TotalPaidCard({
  ticketPrice = 0,
  serviceFee = 0,
  total = 0,
  currency = "EGP",
}) {
  const { language } = useLanguage();
  const t = TEXT[language] || TEXT.EN;

  const formatPrice = (amount) =>
    Number(amount || 0).toFixed(2);

  return (
    <aside className="total-paid">
      <h2 className="total-paid__title">
        {t.title}
      </h2>

      <Ornament className="total-paid__ornament" />

      <div className="total-paid__amount">
        <span className="total-paid__currency">{currency}</span>
        <span>{formatPrice(total)}</span>
      </div>

      <div className="total-paid__details">
        <div className="total-paid__row">
          <span>{t.ticketPrice}</span>
          <span>{currency} {formatPrice(ticketPrice)}</span>
        </div>

        <div className="total-paid__row">
          <span>{t.serviceFee}</span>
          <span>{currency} {formatPrice(serviceFee)}</span>
        </div>
      </div>

      {/* QR area intentionally left empty until the backend provides the real app-download QR. */}

      <div className="total-paid__divider" />

      <div className="total-paid__row total-paid__final">
        <strong>{t.total}</strong>
        <strong>{currency} {formatPrice(total)}</strong>
      </div>

      <Skyline className="total-paid__skyline" />
    </aside>
  );
}

export default TotalPaidCard;