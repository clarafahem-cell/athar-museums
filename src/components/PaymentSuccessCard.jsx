
import { useLanguage } from "../context/LanguageContext";
import "../styles/PaymentSuccessCard.css";

const TEXT = {
  EN: {
    title: "Booking Successful",
    subtitle: "Your booking is confirmed.",
    sent: "Your QR ticket has been sent to your email",
    hint: (
      <>
        Please check your inbox (and your spam folder),
        <br />
        then show the QR code at the museum entrance.
      </>
    ),
    ticketNumber: "Ticket Number",
    pending:
      "Your booking has been successfully submitted. Please complete your payment at the museum to confirm your booking.",
    sending: "Sending...",
    resend: "Resend Email",
    home: "Back to Home",
  },

  AR: {
    title: "تم الحجز بنجاح",
    subtitle: "تم تأكيد حجزك بنجاح.",
    sent: "تم إرسال تذكرتك التي تحتوي على رمز QR إلى بريدك الإلكتروني",
    hint: (
      <>
        يرجى التحقق من صندوق الوارد (ومجلد الرسائل غير المرغوب فيها)،
        <br />
        ثم إظهار رمز QR عند مدخل المتحف.
      </>
    ),
    ticketNumber: "رقم التذكرة",
    pending:
      "تم تسجيل حجزك بنجاح. يُرجى إتمام الدفع في المتحف لتأكيد حجزك.",
    sending: "جارٍ الإرسال...",
    resend: "إعادة إرسال البريد",
    home: "العودة للرئيسية",
  },

  ES: {
    title: "¡Reserva realizada con éxito!",
    subtitle: "Tu reserva ha sido confirmada.",
    sent: "Tu entrada con código QR ha sido enviada a tu correo electrónico",
    hint: (
      <>
        Por favor, revisa tu bandeja de entrada (y la carpeta de spam),
        <br />
        y muestra el código QR en la entrada del museo.
      </>
    ),
    ticketNumber: "Número de entrada",
    pending:
      "Tu reserva se ha registrado correctamente. Por favor, completa el pago en el museo para confirmar tu reserva.",
    sending: "Enviando...",
    resend: "Reenviar correo",
    home: "Volver al inicio",
  },

  IT: {
    title: "Prenotazione completata con successo!",
    subtitle: "La tua prenotazione è confermata.",
    sent: "Il tuo biglietto con codice QR è stato inviato alla tua email",
    hint: (
      <>
        Controlla la tua casella di posta (e la cartella spam),
        <br />
        quindi mostra il codice QR all'ingresso del museo.
      </>
    ),
    ticketNumber: "Numero del biglietto",
    pending:
      "La tua prenotazione è stata registrata correttamente. Completa il pagamento al museo per confermare la prenotazione.",
    sending: "Invio in corso...",
    resend: "Invia nuovamente l'email",
    home: "Torna alla home",
  },
};

function PaymentSuccessCard({
  email = "",
  reference = "",
  onResend,
  onHome,
  resending = false,
}) {
  const { language } = useLanguage();
  const t = TEXT[language] || TEXT.EN;

  return (
    <section className="pay-card">
      <div className="pay-card__check">
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M5 12.5l4.5 4.5L19 7" />
        </svg>
      </div>

      <h2 className="pay-card__title">{t.title}</h2>

      <p className="pay-card__sub">{t.subtitle}</p>

      <p className="pay-card__sent">{t.sent}</p>

      {email && (
        <p className="pay-card__email">{email}</p>
      )}

      <p className="pay-card__hint">{t.hint}</p>

      {reference && (
        <div className="pay-card__ref">
          <span className="pay-card__ref-label">
            {t.ticketNumber}
          </span>

          <span className="pay-card__ref-code">{reference}</span>
        </div>
      )}

      <p className="pay-card__pending-message">
        {t.pending}
      </p>

      <div className="pay-card__actions">
        <button
          type="button"
          className="pay-btn pay-btn--outline"
          onClick={onResend}
          disabled={resending}
        >
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <rect x="3" y="5" width="18" height="14" rx="2" />
            <path d="M3.5 7l8.5 6 8.5-6" />
          </svg>

          {resending ? t.sending : t.resend}
        </button>

        <button
          type="button"
          className="pay-btn pay-btn--gold"
          onClick={onHome}
        >
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M4 11l8-7 8 7" />
            <path d="M6 10v10h12V10" />
            <path d="M10 20v-6h4v6" />
          </svg>

          {t.home}
        </button>
      </div>
    </section>
  );
}

export default PaymentSuccessCard;
