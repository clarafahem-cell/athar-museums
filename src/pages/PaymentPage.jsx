
import { useState } from "react";
import axiosClient from "../api/axiosClient";

import Navbar from "../components/Navbar";
import PaymentSuccessCard from "../components/PaymentSuccessCard";
import TotalPaidCard from "../components/TotalPaidCard";
import TripSummaryCard from "../components/TripSummaryCard";

import { useLanguage } from "../context/LanguageContext";
import "../styles/PaymentPage.css";

const COMPLETED_STORAGE_KEY = "atharCompletedBooking";
const BOOKING_STORAGE_KEY = "atharBooking";

const TEXT = {
  EN: {
    bookingIdUnavailable:
      "Booking ID is unavailable. The confirmation cannot be resent.",
    confirmationSent:
      "Your booking confirmation QR has been sent to your email.",
    resendError:
      "Could not resend the confirmation. Please try again.",
    emailUnavailable: "Email not available",
  },

  AR: {
    bookingIdUnavailable:
      "رقم الحجز غير متاح، لا يمكن إعادة إرسال التأكيد.",
    confirmationSent:
      "تم إرسال رمز تأكيد الحجز إلى بريدك الإلكتروني.",
    resendError:
      "تعذر إعادة إرسال التأكيد. حاولي مرة أخرى.",
    emailUnavailable: "البريد الإلكتروني غير متاح",
  },

  ES: {
    bookingIdUnavailable:
      "El número de reserva no está disponible. No se puede reenviar la confirmación.",
    confirmationSent:
      "El código QR de confirmación de tu reserva se ha enviado a tu correo electrónico.",
    resendError:
      "No se pudo reenviar la confirmación. Inténtalo de nuevo.",
    emailUnavailable: "Correo electrónico no disponible",
  },

  IT: {
    bookingIdUnavailable:
      "Il numero di prenotazione non è disponibile. Non è possibile inviare nuovamente la conferma.",
    confirmationSent:
      "Il codice QR di conferma della prenotazione è stato inviato alla tua email.",
    resendError:
      "Impossibile inviare nuovamente la conferma. Riprova.",
    emailUnavailable: "Email non disponibile",
  },
};

function readCompletedBooking() {
  try {
    return JSON.parse(
      sessionStorage.getItem(COMPLETED_STORAGE_KEY) || "{}"
    );
  } catch {
    return {};
  }
}

function clearBookingData() {
  sessionStorage.removeItem(BOOKING_STORAGE_KEY);
  sessionStorage.removeItem(COMPLETED_STORAGE_KEY);
  localStorage.removeItem(BOOKING_STORAGE_KEY);
  localStorage.removeItem(COMPLETED_STORAGE_KEY);
}

function PaymentPage() {
  const [query, setQuery] = useState("");
  const [resending, setResending] = useState(false);

  const { language } = useLanguage();
  const t = TEXT[language] || TEXT.EN;

  const [bookingData] = useState(() => readCompletedBooking());

  const contactEmail =
    bookingData.contact?.email ||
    bookingData.email ||
      bookingData.contact?.email ||
    "";

  const apiResponse = bookingData.apiResponse || {};
  const booking = apiResponse.booking || {};

  const bookingId =
    booking.id ||
    apiResponse.bookingId ||
    apiResponse.id ||
    null;

  // The backend returns the ticket number in booking.qrCode.
  const ticketNumber = booking.qrCode || "";

  const handleResend = async () => {
    if (resending) return;

    if (!bookingId) {
      alert(t.bookingIdUnavailable);
      return;
    }

    setResending(true);

    try {
      await axiosClient.post("/api/tickets/send-qr", {
        bookingId: Number(bookingId),
      });

      alert(t.confirmationSent);
    } catch (error) {
      alert(
        error.response?.data?.message ||
          t.resendError
      );
    } finally {
      setResending(false);
    }
  };

  const handleHome = () => {
    clearBookingData();

    window.location.href = `${import.meta.env.BASE_URL}?page=museums`;
  };

  return (
    <div className="payment-page">
      <Navbar query={query} onQueryChange={setQuery} />

      <main className="payment-page__content">
        <div className="payment-page__cards">
          <TripSummaryCard bookingData={bookingData} />

          <PaymentSuccessCard
            email={contactEmail || t.emailUnavailable}
            reference={ticketNumber || "-"}
            onResend={handleResend}
            onHome={handleHome}
            resending={resending}
          />

                     <TotalPaidCard
            ticketPrice={booking.ticketType?.price ?? bookingData.ticketPrice ?? 0}
            serviceFee={bookingData.serviceFee ?? 0}
            total={booking.totalPrice ?? bookingData.total ?? 0}
            currency={booking.currency || bookingData.currency || "EGP"}
            typeId={bookingData.typeId}
          />
        </div>
      </main>
    </div>
  );
}

export default PaymentPage;
