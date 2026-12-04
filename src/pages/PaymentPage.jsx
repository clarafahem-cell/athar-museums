
import { useState, useEffect } from "react";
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

  const { language } = useLanguage();
  const isArabic = language === "AR";

  const [bookingData] = useState(() => readCompletedBooking());

  const contactEmail =
    bookingData.contact?.email ||
    bookingData.email ||
    "";

  const apiResponse = bookingData.apiResponse || {};

  const reference =
    apiResponse.bookingReference ||
    apiResponse.reference ||
    apiResponse.booking?.bookingReference ||
    apiResponse.booking?.reference ||
    "ATH-2025-10248";

  const handleResend = () => {
    alert(
      isArabic
        ? "سيتم إعادة إرسال رسالة تأكيد الحجز إلى بريدك الإلكتروني."
        : "Your confirmation email will be resent."
    );
  };

  const handleHome = () => {
    clearBookingData();

    window.location.href = `${import.meta.env.BASE_URL}?page=museums`;
  };

  useEffect(() => {
    return () => {
      clearBookingData();
    };
  }, []);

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
            reference={reference}
            onResend={handleResend}
            onHome={handleHome}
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
