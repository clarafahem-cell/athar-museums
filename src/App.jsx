import { useState } from "react";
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

const BASE = import.meta.env.BASE_URL;

function AppContent() {
  const [query, setQuery] = useState("");

  const params = new URLSearchParams(window.location.search);
  const page = params.get("page");
  
  if (page === "home") {
  return <HomePage />;
}

  if (page === "museums") {
    return (
      <div>
        <Navbar query={query} onQueryChange={setQuery} />
        <MuseumsPage query={query} />
      </div>
    );
  }

  if (page === "museum-details") {
    return (
      <div>
        <Navbar
          query={query}
          onQueryChange={setQuery}
          variant="details"
        />
        <MuseumDetailsPage />
      </div>
    );
  }

  if (page === "signup") {
    return <SignupPage />;
  }

  if (page === "booking") {
    return <BookingPage />;
  }

  if (page === "contact-details") {
    return (
      <ContactDetails
        onBack={() => (window.location.href = `${BASE}?page=booking`)}
        onNext={() => (window.location.href = `${BASE}?page=review-payment`)}
      />
    );
  }

  if (page === "review-payment") {
    return (
      <ReviewPayment
        onBack={() => (window.location.href = `${BASE}?page=contact-details`)}
        onEditContact={() => (window.location.href = `${BASE}?page=contact-details`)}
        onEditBooking={() => (window.location.href = `${BASE}?page=booking`)}
        onNext={() => (window.location.href = `${BASE}?page=payment`)}
      />
    );
  }

  if (page === "payment") {
    return <PaymentPage />;
  }

  return <LoginPage />;
}

function App() {
  return (
    <LanguageProvider>
      <AppContent />
    </LanguageProvider>
  );
}

export default App;