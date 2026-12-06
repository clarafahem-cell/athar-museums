import { useState, useEffect, useRef } from "react";
import {
  Search,
  X,
  Globe,
  ChevronDown,
  ArrowLeft,
  LogOut,
} from "lucide-react";
import "../styles/Navbar.css";
import logo from "../assets/images/logo.png";
import { useLanguage } from "../context/LanguageContext";
import { useLoader } from "./loader/LoaderProvider";

const BASE = import.meta.env.BASE_URL;

const clearBookingData = () => {
  sessionStorage.removeItem("atharBooking");
  sessionStorage.removeItem("atharCompletedBooking");
  localStorage.removeItem("atharBooking");
  localStorage.removeItem("atharCompletedBooking");
};

function Navbar({
  query = "",
  onQueryChange = () => {},
  variant = "default",
}) {
  const [open, setOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const { language, setLanguage, t } = useLanguage();
  const { showLoader } = useLoader();
  const inputRef = useRef(null);

  const closeMenu = () => setOpen(false);
  const isBooking = variant === "booking";
  const isDetails = variant === "details";

  const currentPage =
    new URLSearchParams(window.location.search).get("page") || "home";

  const handleLogout = () => {
    clearBookingData();

    localStorage.removeItem("token");
    localStorage.removeItem("user");
    sessionStorage.removeItem("token");
    sessionStorage.removeItem("user");

    window.location.assign(BASE);
  };

  const handleNavigation = (event, destination, clearBooking = false) => {
    event.preventDefault();
    closeMenu();

    showLoader({
      onCovered: () => {
        if (clearBooking) {
          clearBookingData();
        }

        window.location.href = destination;
      },
    });
  };

  const handleLeaveBooking = (event) => {
    handleNavigation(event, `${BASE}?page=museums`, true);
  };

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "Escape") {
        setOpen(false);
        setSearchOpen(false);
      }
    };

    document.addEventListener("keydown", onKey);
    document.body.style.overflow = open ? "hidden" : "";

    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open]);

  useEffect(() => {
    if (searchOpen) inputRef.current?.focus();
  }, [searchOpen]);

  if (isBooking) {
    return (
      <header className="navbar navbar--booking">
        <div className="navbar__brand">
          <div className="navbar__logo">
            <img src={logo} alt="Athar logo" />
          </div>
        </div>

        <a
          className="navbar__back"
          href={`${BASE}?page=museums`}
          onClick={handleLeaveBooking}
        >
          <ArrowLeft size={18} strokeWidth={2.2} />
          <span>{t("backToHome")}</span>
        </a>
      </header>
    );
  }

  return (
    <header className="navbar">
      <div className="navbar__brand">
        <button
          className="navbar__menu"
          aria-label={t("openMenu")}
          aria-expanded={open}
          onClick={() => setOpen(true)}
        >
          <svg
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
          >
            <path d="M3 6h18M3 12h18M3 18h18" />
          </svg>
        </button>

        <div className="navbar__logo">
          <img src={logo} alt="Athar logo" />
        </div>
      </div>

      <div
        className={`navbar__overlay ${open ? "open" : ""}`}
        onClick={closeMenu}
      />

      <nav className={`navbar__links ${open ? "open" : ""}`}>
        <button
          className="navbar__close"
          aria-label={t("closeMenu")}
          onClick={closeMenu}
        >
          <svg
            width="22"
            height="22"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
          >
            <path d="M6 6l12 12M18 6L6 18" />
          </svg>
        </button>

        <a
          href={`${BASE}?page=home`}
          className={currentPage === "home" ? "active" : ""}
          onClick={(event) => {
            event.preventDefault();
            clearBookingData();
            closeMenu();
            window.location.href = `${BASE}?page=home`;
          }}
        >
          {t("home")}
        </a>

        <a
          href={`${BASE}?page=museums`}
          className={currentPage === "museums" ? "active" : ""}
          onClick={handleLeaveBooking}
        >
          {t("museums")}
        </a>

        <a href="#about" onClick={closeMenu}>
          {t("about")}
        </a>

        <a href="#contact" onClick={closeMenu}>
          {t("contact")}
        </a>

        <div className="navbar__language">
          <Globe size={18} />
          <span>{t("language")}</span>
          <ChevronDown size={16} />

          <select
            value={language}
            onChange={(e) => setLanguage(e.target.value)}
            aria-label={t("selectLanguage")}
          >
            <option value="EN">English</option>
            <option value="AR">العربية</option>
            <option value="ES">Español</option>
            <option value="IT">Italiano</option>
          </select>
        </div>

        <button
          type="button"
          className="navbar__logout"
          onClick={handleLogout}
        >
          <LogOut size={18} />
          <span>{t("logOut")}</span>
        </button>
      </nav>

      <div className="navbar__actions">
        <button
          type="button"
          className={`navbar__search-btn ${query ? "has-query" : ""}`}
          aria-label={t("search")}
          aria-expanded={searchOpen}
          onClick={() => setSearchOpen((s) => !s)}
        >
          <Search size={18} strokeWidth={2} />
        </button>

        {isDetails && (
          <a
            href={`${BASE}?page=home`}
            className="navbar__back"
            onClick={(event) =>
              handleNavigation(event, `${BASE}?page=home`)
            }
          >
            <ArrowLeft size={18} strokeWidth={2.2} />
            <span>{t("backToHome")}</span>
          </a>
        )}

        {!isDetails && (
          <button
            type="button"
            className="navbar__book"
            onClick={() => {
              showLoader({
                onCovered: () => {
                  clearBookingData();
                  window.location.href = `${BASE}?page=booking`;
                },
              });
            }}
          >
            <svg
              width="14"
              height="14"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <rect x="3" y="4" width="18" height="18" rx="2" />
              <path d="M16 2v4M8 2v4M3 10h18" />
            </svg>
            {t("bookNow")}
          </button>
        )}
      </div>

      <div className={`navbar__search ${searchOpen ? "open" : ""}`}>
        <Search
          className="navbar__search-icon"
          size={18}
          strokeWidth={2}
        />

        <input
          ref={inputRef}
          type="search"
          placeholder={t("searchMuseum")}
          value={query}
          onChange={(e) => onQueryChange(e.target.value)}
        />

        {query && (
          <button
            type="button"
            className="navbar__search-clear"
            aria-label={t("search")}
            onClick={() => onQueryChange("")}
          >
            <X size={16} strokeWidth={2.2} />
          </button>
        )}
      </div>
    </header>
  );
}

export default Navbar;