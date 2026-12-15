import { useEffect, useState } from "react";
import axiosClient from "./api/axiosClient";
import { preloadMuseumImages } from "./components/MuseumImage";
import LoginPage from "./pages/LoginPage";
import HomePage from "./pages/HomePage";
import SignupPage from "./pages/SignupPage";
import BookingPage from "./pages/BookingPage";
import PaymentPage from "./pages/PaymentPage";
import Navbar from "./components/Navbar";
import MuseumsPage from "./pages/MuseumsPage";
import MuseumDetailsPage from "./pages/MuseumDetailsPage";
import ContactDetails from "./components/ContactDetails";
import ReviewPayment from "./components/ReviewPayment";
import { LanguageProvider } from "./context/LanguageContext";

import { LoaderProvider } from "./components/loader/LoaderProvider";
import "./styles/loader.css";

const BASE = import.meta.env.BASE_URL;

function clearBookingData() {
  sessionStorage.removeItem("atharBooking");
  sessionStorage.removeItem("atharCompletedBooking");
  localStorage.removeItem("atharBooking");
  localStorage.removeItem("atharCompletedBooking");
}

function PageTransition({ children }) {
  return (
    <>
      <style>
        {`
          @keyframes atharPageEnter {
            from {
              opacity: 0;
              transform: translateY(18px) scale(0.99);
            }
            to {
              opacity: 1;
              transform: translateY(0) scale(1);
            }
          }

          .athar-page-transition {
            animation: atharPageEnter 550ms cubic-bezier(0.22, 1, 0.36, 1) both;
            min-height: 100vh;
          }

          @media (prefers-reduced-motion: reduce) {
            .athar-page-transition {
              animation: none;
            }
          }
        `}
      </style>

      <div className="athar-page-transition">
        {children}
      </div>
    </>
  );
}

function AppContent() {
  const [query, setQuery] = useState("");

  const params = new URLSearchParams(window.location.search);
  const page = params.get("page");

  if (page === "home") {
    clearBookingData();

    return (
      <PageTransition>
        <HomePage />
      </PageTransition>
    );
  }

  if (page === "museums") {
    clearBookingData();

    return (
      <PageTransition>
        <div>
          <Navbar query={query} onQueryChange={setQuery} />
          <MuseumsPage query={query} />
        </div>
      </PageTransition>
    );
  }

  if (page === "museum-details") {
    clearBookingData();

    return (
      <PageTransition>
        <div>
          <Navbar
            query={query}
            onQueryChange={setQuery}
            variant="details"
          />
          <MuseumDetailsPage />
        </div>
      </PageTransition>
    );
  }

  if (page === "signup") {
    clearBookingData();
    return <SignupPage />;
  }

  if (page === "booking") {
    return (
      <PageTransition>
        <BookingPage />
      </PageTransition>
    );
  }

  if (page === "contact-details") {
    return (
      <PageTransition>
        <ContactDetails
          onBack={() => (window.location.href = `${BASE}?page=booking`)}
          onNext={() => (window.location.href = `${BASE}?page=review-payment`)}
        />
      </PageTransition>
    );
  }

  if (page === "review-payment") {
    return (
      <PageTransition>
        <ReviewPayment
          onBack={() => (window.location.href = `${BASE}?page=contact-details`)}
          onEditContact={() => (window.location.href = `${BASE}?page=contact-details`)}
          onEditBooking={() => (window.location.href = `${BASE}?page=booking`)}
          onNext={() => (window.location.href = `${BASE}?page=payment`)}
        />
      </PageTransition>
    );
  }

  if (page === "payment") {
    return (
      <PageTransition>
        <PaymentPage />
      </PageTransition>
    );
  }

  clearBookingData();
  return <LoginPage />;
}

function App() {
  // تحميل صور المتاحف أول ما الموقع يفتح، قبل ما المستخدم يوصل لصفحة Museums
  useEffect(() => {
    axiosClient
      .get("/api/museums")
      .then((response) => {
        const list = response.data?.museums || [];
        preloadMuseumImages(list.map((m) => m.images?.[0]));
      })
      .catch(() => {});
  }, []);

  return (
    <LanguageProvider>
      <LoaderProvider>
        <AppContent />
      </LoaderProvider>
    </LanguageProvider>
  );
}

export default App;