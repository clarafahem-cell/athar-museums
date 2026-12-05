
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
  const isArabic = language === "AR";

  const [bookingData] = useState(() => readCompletedBooking());

  const contactEmail =
    bookingData.contact?.email ||
    bookingData.email ||
    "";

  const apiResponse = bookingData.apiResponse || {};
  const booking = apiResponse.booking || {};

  const bookingId =
    booking.id ||
    apiResponse.bookingId ||
    apiResponse.id ||
    null;

  const reference =
    booking.bookingReference ||
    booking.reference ||
    apiResponse.bookingReference ||
    apiResponse.reference ||
    "";

  const handleResend = async () => {
    if (resending) return;

    if (!bookingId) {
      alert(
        isArabic
          ? "رقم الحجز غير متاح، لا يمكن إعادة إرسال التأكيد."
          : "Booking ID is unavailable. The confirmation cannot be resent."
      );
      return;
    }

    setResending(true);

    try {
      await axiosClient.post("/api/tickets/send-qr", {
        bookingId: Number(bookingId),
      });

      alert(
        isArabic
          ? "تم إرسال رمز تأكيد الحجز إلى بريدك الإلكتروني."
          : "Your booking confirmation QR has been sent to your email."
      );
    } catch (error) {
      alert(
        error.response?.data?.message ||
          (isArabic
            ? "تعذر إعادة إرسال التأكيد. حاولي مرة أخرى."
            : "Could not resend the confirmation. Please try again.")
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
            email={
              contactEmail ||
              (isArabic
                ? "البريد الإلكتروني غير متاح"
                : "Email not available")
            }
            reference={reference || "-"}
            onResend={handleResend}
            onHome={handleHome}
            resending={resending}
          />

          <TotalPaidCard
            ticketPrice={bookingData.ticketPrice || 0}
     
            serviceFee={bookingData.serviceFee || 0}
            total={bookingData.total || 0}
            currency={bookingData.currency || "EGP"}
          />
        </div>
      </main>
    </div>
  );
}

export default PaymentPage;
