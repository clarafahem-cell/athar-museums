
import { useLanguage } from "../context/LanguageContext";
import "../styles/TotalPaidCard.css";
import { Ornament, Skyline } from "./PaymentIcons";
import atharQr from "../assets/images/athar-static-qr.png";
const TEXT = {
  EN: { title: "Due at Museum", total: "Total" },
  AR: { title: "المبلغ المستحق في المتحف", total: "الإجمالي" },
  ES: { title: "A pagar en el museo", total: "Total" },
  IT: { title: "Da pagare al museo", total: "Totale" },
};

function TotalPaidCard({ total = 0, currency = "EGP", typeId }) {
  const { language } = useLanguage();
  const t = TEXT[language] || TEXT.EN;

  const formattedTotal = Number(total || 0).toFixed(2);

  return (
    <aside className="total-paid">
      <h2 className="total-paid__title">{t.title}</h2>

      <Ornament className="total-paid__ornament" />

      <div className="total-paid__amount">
        <span className="total-paid__currency">{currency}</span>
        <span>{formattedTotal}</span>
      </div>

      <div className="total-paid__divider" />

      <div className="total-paid__row total-paid__final">
        <strong>{t.total}</strong>
        <strong>{currency} {formattedTotal}</strong>
      </div>

      {typeId === "self" && (
        <div className="total-paid__qr">
  <img
  src={atharQr}
  alt="ATHAR Mobile Application Static QR Code"
/>

          <h3>Download Our Mobile Application</h3>

          <p>
            To enjoy your self-guided tour, please download the ATHAR
            mobile application.
          </p>
        </div>
      )}

      <Skyline className="total-paid__skyline" />
    </aside>
  );
}

export default TotalPaidCard;
