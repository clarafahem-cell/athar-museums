
import { useEffect, useRef, useState } from "react";
import Navbar from "./Navbar";
import { useLanguage } from "../context/LanguageContext";
import "../styles/ContactDetails.css";
import axiosClient from "../api/axiosClient";

const sendOtp = async (email) => {
  const response = await axiosClient.post("/api/auth/send-otp", { email });
  return response.data;
};

const verifyOtp = async (email, code) => {
  const response = await axiosClient.post("/api/auth/verify-otp", {
    email,
    code,
  });

  if (response.data?.verified !== true) {
    throw new Error("Email verification failed.");
  }

  return response.data;
};

const apiMessage = (err, fallback) =>
  err?.response?.data?.message || err?.message || fallback;

const OTP_LENGTH = 4;
const RESEND_SECONDS = 30;
const STORAGE_KEY = "atharBooking";

const NATIONALITY_LABEL = {
  egyptian: { EN: "Egyptian", AR: "مصري" },
  other: { EN: "Foreign", AR: "أجنبي" },
  expatriate: { EN: "Expatriate", AR: "مقيم" },
};

function readStored() {
  try {
    return JSON.parse(sessionStorage.getItem(STORAGE_KEY)) || null;
  } catch {
    return null;
  }
}

function patchStored(patch) {
  const current = readStored();
  if (!current) return;

  try {
    sessionStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ ...current, ...patch })
    );
  } catch {
    // Ignore storage errors.
  }
}

function toSummary(stored, language = "EN") {
  if (!stored) {
    return {
      museum: "-",
      ticketType: "-",
      date: "-",
      entryTime: "-",
      visitors: "-",
      totalLabel: language === "AR" ? "الإجمالي" : "Total",
      total: "-",
    };
  }

  const d = stored.date ? new Date(stored.date) : null;
  const nat = NATIONALITY_LABEL[stored.nationality]?.[language] || "";

  return {
    museum: stored.museum || "-",
    ticketType: stored.type || "-",
    date: d
      ? d.toLocaleDateString(
          language === "AR" ? "ar-EG" : "en-GB",
          { day: "numeric", month: "short", year: "numeric" }
        )
      : "-",
    entryTime: stored.timeLabel || "-",
    visitors: `${stored.visitorsText || "-"}${nat ? ` (${nat})` : ""}`,
    totalLabel:
      language === "AR"
        ? stored.nationality === "egyptian"
          ? "الإجمالي للمصريين"
          : stored.nationality === "expatriate"
            ? "الإجمالي للمقيمين"
            : "الإجمالي للأجانب"
        : `${nat} Total`,
    total:
      stored.currency && stored.ticketPrice != null
        ? `${stored.currency} ${stored.ticketPrice}`
        : "-",
    contact: stored.contact,
    verifiedEmail: stored.verifiedEmail,
  };
}

/* ------------------------------------------------------------------ */
/* Icons                                                              */
/* ------------------------------------------------------------------ */

const ICONS = {
  user: (
    <>
      <path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2" />
      <circle cx="12" cy="7" r="4" />
    </>
  ),
  mail: (
    <>
      <rect width="20" height="16" x="2" y="4" rx="2" />
      <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
    </>
  ),
  phone: (
    <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
  ),
  globe: (
    <>
      <circle cx="12" cy="12" r="10" />
      <path d="M2 12h20" />
      <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
    </>
  ),
  chevron: <path d="m6 9 6 6 6-6" />,
  info: (
    <>
      <circle cx="12" cy="12" r="10" />
      <path d="M12 16v-4" />
      <path d="M12 8h.01" />
    </>
  ),
  museum: (
    <>
      <line x1="3" x2="21" y1="22" y2="22" />
      <line x1="6" x2="6" y1="18" y2="11" />
      <line x1="10" x2="10" y1="18" y2="11" />
      <line x1="14" x2="14" y1="18" y2="11" />
      <line x1="18" x2="18" y1="18" y2="11" />
      <polygon points="12 2 20 7 4 7" />
    </>
  ),
  ticket: (
    <>
      <path d="M2 9a3 3 0 0 1 0 6v2a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-2a3 3 0 0 1 0-6V7a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2Z" />
      <path d="M13 5v2" />
      <path d="M13 17v2" />
      <path d="M13 11v2" />
    </>
  ),
  calendar: (
    <>
      <path d="M8 2v4" />
      <path d="M16 2v4" />
      <rect width="18" height="18" x="3" y="4" rx="2" />
      <path d="M3 10h18" />
    </>
  ),
  clock: (
    <>
      <circle cx="12" cy="12" r="10" />
      <polyline points="12 6 12 12 16 14" />
    </>
  ),
  users: (
    <>
      <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
      <circle cx="9" cy="7" r="4" />
      <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
      <path d="M16 3.13a4 4 0 0 1 0 7.75" />
    </>
  ),
  x: (
    <>
      <path d="M18 6 6 18" />
      <path d="m6 6 12 12" />
    </>
  ),
};

function Icon({ name, size = 20 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {ICONS[name]}
    </svg>
  );
}

/* ------------------------------------------------------------------ */
/* Validation                                                         */
/* ------------------------------------------------------------------ */

function validate(form, isArabic) {
  const errors = {};

  if (form.fullName.trim().length < 3) {
    errors.fullName = isArabic
      ? "اكتبي الاسم بالكامل كما هو في بطاقة الهوية أو جواز السفر."
      : "Enter your full name as it appears on your ID or passport.";
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(form.email.trim())) {
    errors.email = isArabic
      ? "أدخلي بريدًا إلكترونيًا صحيحًا."
      : "Enter a valid email address.";
  }

  const digits = form.phone.replace(/\D/g, "");
  const phoneOk =
    form.phoneCode === "+20"
      ? /^0?1[0125]\d{8}$/.test(digits)
      : digits.length >= 6 && digits.length <= 14;

  if (!phoneOk) {
    errors.phone = isArabic
      ? "أدخلي رقم هاتف صحيحًا."
      : "Enter a valid mobile number.";
  }

  if (!form.nationality) {
    errors.nationality = isArabic
      ? "اختاري الجنسية."
      : "Choose your nationality.";
  }

  return errors;
}

function translateSummaryValue(value, isArabic) {
  if (!isArabic || !value) return value;

  const translations = {
    "Grand Egyptian Museum": "المتحف المصري الكبير",
    "The Egyptian Museum": "المتحف المصري",
    "National Museum of Egyptian Civilization": "المتحف القومي للحضارة المصرية",
    "Luxor Museum": "متحف الأقصر",
    "Museum of Islamic Art": "متحف الفن الإسلامي",
    "Nubian Museum": "متحف النوبة",
    "Admission Ticket": "تذكرة دخول",
    "Museum Ticket": "تذكرة المتحف",
    "Robot Tour": "جولة الروبوت",
    "Self Guided Tour": "جولة ذاتية",
    Egyptian: "مصري",
    Foreign: "أجنبي",
    Expatriate: "مقيم",
    "Egyptian Total": "الإجمالي للمصريين",
    "Foreign Total": "الإجمالي للأجانب",
    "Expatriate Total": "الإجمالي للمقيمين",
  };

  let result = translations[value] || value;

  result = result
    .replace(/\bAdults?\b/g, "بالغ")
    .replace(/\bChildren\b/g, "أطفال")
    .replace(/\bChild\b/g, "طفل")
    .replace(/\bStudents?\b/g, "طالب");

  return result;
}

/* ------------------------------------------------------------------ */
/* Main screen                                                         */
/* ------------------------------------------------------------------ */

export default function ContactDetails({
  booking: bookingProp,
  onUpdateBooking,
  onBack,
  onNext,
  onEditBooking,
}) {
  const { language } = useLanguage();
  const isArabic = language === "AR";
  const booking = bookingProp || toSummary(readStored(), language);

  const saved = booking.contact || {};

  const [countries, setCountries] = useState([]);
  const [countriesLoading, setCountriesLoading] = useState(true);
  const [countriesError, setCountriesError] = useState("");

  const [form, setForm] = useState({
    fullName: saved.fullName || "",
    email: saved.email || "",
    phoneCode: saved.phoneCode || "+20",
    phoneCountryCode: saved.phoneCountryCode || "",
    phone: saved.phone || "",
    nationality: saved.nationality || "",
  });

  const [touched, setTouched] = useState({});
  const [sending, setSending] = useState(false);
  const [apiError, setApiError] = useState("");
  const [otpOpen, setOtpOpen] = useState(false);

  // تحميل قائمة الدول من الـ Backend
  useEffect(() => {
    let active = true;

    const loadCountries = async () => {
      setCountriesLoading(true);
      setCountriesError("");

      try {
        const response = await axiosClient.get("/api/bookings/countries");
        const list = response.data?.countries;

        if (!Array.isArray(list)) {
          throw new Error("Invalid countries response.");
        }

        if (!active) return;

        setCountries(list);

        // تحويل الجنسية القديمة إلى الاسم الإنجليزي المعتمد من الـ API
        setForm((previous) => {
          const savedNationality = previous.nationality?.trim().toLowerCase();

          const matchedNationality = list.find((country) =>
            [country.name, country.code, country.label].some(
              (value) =>
                value?.trim().toLowerCase() === savedNationality
            )
          );

          const savedPhoneCode = previous.phoneCode;

          const matchedPhoneCountry =
            list.find(
              (country) =>
                country.code === previous.phoneCountryCode
            ) ||
            list.find(
              (country) =>
                country.dialCode &&
                country.dialCode === savedPhoneCode
            ) ||
            list.find((country) => country.code === "EG");

          return {
            ...previous,
            nationality: matchedNationality
              ? matchedNationality.name
              : "",
            phoneCountryCode:
              matchedPhoneCountry?.code || "",
            phoneCode:
              matchedPhoneCountry?.dialCode || previous.phoneCode,
          };
        });
      } catch (err) {
        if (!active) return;

        setCountriesError(
          apiMessage(
            err,
            isArabic
              ? "تعذّر تحميل قائمة الدول. حاولي مرة أخرى."
              : "Could not load the countries list. Please try again."
          )
        );
      } finally {
        if (active) setCountriesLoading(false);
      }
    };

    loadCountries();

    return () => {
      active = false;
    };
  }, []);

  const update = (patch) => {
    patchStored(patch);
    onUpdateBooking?.(patch);
  };

  const errors = validate(form, isArabic);

  const change = (field, value) => {
    const next = { ...form, [field]: value };
    setForm(next);
    update({ contact: next });
  };

  const changePhoneCountry = (countryCode) => {
    const selectedCountry = countries.find(
      (country) => country.code === countryCode
    );

    if (!selectedCountry) return;

    const next = {
      ...form,
      phoneCountryCode: selectedCountry.code,
      phoneCode: selectedCountry.dialCode || "",
    };

    setForm(next);
    update({ contact: next });
  };

  const blur = (field) =>
    setTouched((previous) => ({ ...previous, [field]: true }));

  const showError = (field) => touched[field] && errors[field];

  const handleVerify = async () => {
    setTouched({
      fullName: true,
      email: true,
      phone: true,
      nationality: true,
    });

    if (countriesLoading || countriesError || countries.length === 0) {
      return;
    }

    if (Object.keys(errors).length) return;

    setApiError("");

    if (
      booking.verifiedEmail &&
      booking.verifiedEmail === form.email.trim()
    ) {
      onNext?.();
      return;
    }

    setSending(true);

    try {
      await sendOtp(form.email.trim());
      setOtpOpen(true);
    } catch (err) {
      setApiError(
        apiMessage(
          err,
          isArabic
            ? "تعذّر إرسال الرمز. حاولي مرة أخرى."
            : "Couldn’t send the code. Please try again."
        )
      );
    } finally {
      setSending(false);
    }
  };

  const handleVerified = () => {
    update({ verifiedEmail: form.email.trim() });
    setOtpOpen(false);
    onNext?.();
  };

  return (
    <div
      className={`cd-page ${isArabic ? "rtl" : ""}`}
      dir={isArabic ? "rtl" : "ltr"}
    >
      <Navbar variant="booking" />

      <div className="cd-content">
        <h1 className="cd-title">
          {isArabic ? "بيانات التواصل" : "Contact Details"}
        </h1>

        <main className="cd-layout">
          <section className="cd-card cd-form">
            <h2>
              {isArabic
                ? "بيانات التواصل للزائر"
                : "Visitor Contact Information"}
            </h2>

            <p className="cd-muted">
              {isArabic
                ? "هنبعت رمز التحقق المكوّن من 4 أرقام وتأكيد الحجز وتذاكر QR على البيانات دي."
                : "We’ll send your 4-digit verification code, booking confirmation, and QR tickets to these details."}
            </p>

            <div className="cd-field">
              <div className="cd-label-row">
                <label htmlFor="fullName">
                  {isArabic ? "الاسم بالكامل" : "Full Name"}
                </label>
                <span className="cd-hint">
                  {isArabic
                    ? "كما هو مدوّن في بطاقة الهوية أو جواز السفر"
                    : "Name as it appears on ID / Passport"}
                </span>
              </div>

              <div
                className={`cd-input ${
                  showError("fullName") ? "has-error" : ""
                }`}
              >
                <Icon name="user" />
                <input
                  id="fullName"
                  type="text"
                  autoComplete="name"
                  value={form.fullName}
                  onChange={(e) => change("fullName", e.target.value)}
                  onBlur={() => blur("fullName")}
                  aria-invalid={!!showError("fullName")}
                />
              </div>

              {showError("fullName") && (
                <p className="cd-error" role="alert">
                  {errors.fullName}
                </p>
              )}
            </div>

            <div className="cd-row">
              <div className="cd-field">
                <div className="cd-label-row">
                  <label htmlFor="email">
                    {isArabic ? "البريد الإلكتروني" : "Email Address"}
                  </label>
                </div>

                <div
                  className={`cd-input ${
                    showError("email") ? "has-error" : ""
                  }`}
                >
                  <Icon name="mail" />
                  <input
                    id="email"
                    type="email"
                    autoComplete="email"
                    value={form.email}
                    onChange={(e) => change("email", e.target.value)}
                    onBlur={() => blur("email")}
                    aria-invalid={!!showError("email")}
                  />
                </div>

                {showError("email") && (
                  <p className="cd-error" role="alert">
                    {errors.email}
                  </p>
                )}
              </div>

              <div className="cd-field">
                <div className="cd-label-row">
                  <label htmlFor="phone">
                    {isArabic ? "رقم الهاتف المحمول" : "Mobile Number"}
                  </label>
                </div>

                <div
                  className={`cd-input ${
                    showError("phone") ? "has-error" : ""
                  }`}
                >
                  <Icon name="phone" />

                  <div className="cd-dial">
                    <select
                      aria-label={
                        isArabic ? "مفتاح الدولة" : "Country code"
                      }
                      value={form.phoneCountryCode}
                      onChange={(e) =>
                        changePhoneCountry(e.target.value)
                      }
                      disabled={
                        countriesLoading ||
                        !!countriesError ||
                        countries.length === 0
                      }
                    >
                      {countries.map((country) => (
                        <option
                          key={country.code}
                          value={country.code}
                          disabled={!country.dialCode}
                        >
                          {country.code} {country.dialCode || ""}
                        </option>
                      ))}
                    </select>
                    <Icon name="chevron" size={14} />
                  </div>

                  <span className="cd-divider" />

                  <input
                    id="phone"
                    type="tel"
                    inputMode="numeric"
                    autoComplete="tel-national"
                    value={form.phone}
                    onChange={(e) =>
                      change(
                        "phone",
                        e.target.value.replace(/[^\d\s]/g, "")
                      )
                    }
                    onBlur={() => blur("phone")}
                    aria-invalid={!!showError("phone")}
                  />
                </div>

                {showError("phone") && (
                  <p className="cd-error" role="alert">
                    {errors.phone}
                  </p>
                )}
              </div>
            </div>

            <div className="cd-field">
              <div className="cd-label-row">
                <label htmlFor="nationality">
                  {isArabic ? "الجنسية" : "Nationality"}
                </label>
              </div>

              <div
                className={`cd-input cd-select ${
                  showError("nationality") ? "has-error" : ""
                }`}
              >
                <Icon name="globe" />

                <select
                  id="nationality"
                  value={form.nationality}
                  onChange={(e) =>
                    change("nationality", e.target.value)
                  }
                  onBlur={() => blur("nationality")}
                  aria-invalid={!!showError("nationality")}
                  disabled={
                    countriesLoading ||
                    !!countriesError ||
                    countries.length === 0
                  }
                >
                  <option value="" disabled>
                    {countriesLoading
                      ? isArabic
                        ? "جارٍ تحميل الدول..."
                        : "Loading countries..."
                      : isArabic
                        ? "اختاري الجنسية"
                        : "Select nationality"}
                  </option>

                  {countries.map((country) => (
                    <option
                      key={country.code}
                      value={country.name}
                    >
                      {country.label}
                    </option>
                  ))}
                </select>

                <Icon name="chevron" />
              </div>

              {showError("nationality") && (
                <p className="cd-error" role="alert">
                  {errors.nationality}
                </p>
              )}

              {countriesError && (
                <p className="cd-error" role="alert">
                  {countriesError}
                </p>
              )}
            </div>

            <div className="cd-note">
              <Icon name="info" size={18} />
              <span>
                {isArabic
                  ? "تأكدي من صحة بريدك الإلكتروني — سيتم إرسال رمز تحقق قبل إتمام الحجز."
                  : "Please ensure your email is accurate — an OTP verification code will be sent before checkout."}
              </span>
            </div>

            {apiError && (
              <p className="cd-error cd-api-error" role="alert">
                {apiError}
              </p>
            )}

            <div className="cd-actions">
              <button
                type="button"
                className="cd-btn ghost"
                onClick={onBack}
              >
                {isArabic
                  ? "العودة إلى التذاكر ←"
                  : "← Back to Tickets"}
              </button>

              <button
                type="button"
                className="cd-btn primary"
                onClick={handleVerify}
                disabled={
                  sending ||
                  countriesLoading ||
                  !!countriesError ||
                  countries.length === 0
                }
              >
                {sending
                  ? isArabic
                    ? "جارٍ إرسال الرمز…"
                    : "Sending code…"
                  : isArabic
                    ? "تحقق من البريد والمتابعة ›"
                    : "Verify Email & Continue ›"}
              </button>
            </div>
          </section>

          <aside className="cd-card cd-summary">
            <div className="cd-summary-head">
              <h2>
                {isArabic ? "ملخص الحجز" : "Booking Summary"}
              </h2>

              <button
                type="button"
                className="cd-link"
                onClick={onEditBooking || onBack}
              >
                {isArabic ? "تعديل" : "Edit"}
              </button>
            </div>

            <dl>
              <SummaryRow
                icon="museum"
                label={isArabic ? "المتحف" : "Museum"}
                value={translateSummaryValue(booking.museum, isArabic)}
              />
              <SummaryRow
                icon="ticket"
                label={isArabic ? "نوع التذكرة" : "Ticket Type"}
                value={translateSummaryValue(
                  booking.ticketType,
                  isArabic
                )}
              />
              <SummaryRow
                icon="calendar"
                label={isArabic ? "التاريخ" : "Date"}
                value={booking.date}
              />
              <SummaryRow
                icon="clock"
                label={isArabic ? "وقت الدخول" : "Entry Time"}
                value={booking.entryTime}
              />
              <SummaryRow
                icon="users"
                label={isArabic ? "الزوار" : "Visitors"}
                value={translateSummaryValue(
                  booking.visitors,
                  isArabic
                )}
              />
            </dl>

            <div className="cd-total">
              <span>
                {translateSummaryValue(booking.totalLabel, isArabic)}
              </span>
              <strong>{booking.total}</strong>
            </div>
          </aside>
        </main>
      </div>

      {otpOpen && (
        <OtpModal
          email={form.email.trim()}
          onClose={() => setOtpOpen(false)}
          onVerified={handleVerified}
        />
      )}
    </div>
  );
}

function SummaryRow({ icon, label, value }) {
  return (
    <div className="cd-summary-row">
      <dt>
        <Icon name={icon} size={18} />
        {label}
      </dt>
      <dd>{value}</dd>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* OTP modal                                                          */
/* ------------------------------------------------------------------ */

function OtpModal({ email, onClose, onVerified }) {
  const { language } = useLanguage();
  const isArabic = language === "AR";

  const [digits, setDigits] = useState(
    Array(OTP_LENGTH).fill("")
  );
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [seconds, setSeconds] = useState(RESEND_SECONDS);

  const inputs = useRef([]);

  useEffect(() => {
    inputs.current[0]?.focus();
  }, []);

  useEffect(() => {
    if (seconds <= 0) return undefined;

    const timer = setTimeout(
      () => setSeconds((previous) => previous - 1),
      1000
    );

    return () => clearTimeout(timer);
  }, [seconds]);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "Escape") onClose();
    };

    window.addEventListener("keydown", onKey);

    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const reset = () => {
    setDigits(Array(OTP_LENGTH).fill(""));
    inputs.current[0]?.focus();
  };

  const submit = async (code) => {
    if (loading) return;

    setLoading(true);
    setError("");

    try {
      await verifyOtp(email, code);
      onVerified();
    } catch (err) {
      setError(
        apiMessage(
          err,
          isArabic
            ? "الرمز غير صحيح. حاولي مرة أخرى."
            : "The code is incorrect. Try again."
        )
      );
      reset();
    } finally {
      setLoading(false);
    }
  };

  const fill = (next) => {
    setDigits(next);

    if (next.every(Boolean)) {
      submit(next.join(""));
    }
  };

  const handleChange = (index, value) => {
    const digit = value.replace(/\D/g, "").slice(-1);
    const next = [...digits];

    next[index] = digit;

    if (digit && index < OTP_LENGTH - 1) {
      inputs.current[index + 1]?.focus();
    }

    fill(next);
  };

  const handleKeyDown = (index, e) => {
    if (
      e.key === "Backspace" &&
      !digits[index] &&
      index > 0
    ) {
      inputs.current[index - 1]?.focus();
    }

    if (e.key === "ArrowLeft" && index > 0) {
      inputs.current[index - 1]?.focus();
    }

    if (
      e.key === "ArrowRight" &&
      index < OTP_LENGTH - 1
    ) {
      inputs.current[index + 1]?.focus();
    }
  };

  const handlePaste = (e) => {
    e.preventDefault();

    const pasted = e.clipboardData
      .getData("text")
      .replace(/\D/g, "")
      .slice(0, OTP_LENGTH);

    if (!pasted) return;

    const next = Array(OTP_LENGTH).fill("");

    pasted.split("").forEach((digit, index) => {
      next[index] = digit;
    });

    inputs.current[
      Math.min(pasted.length, OTP_LENGTH - 1)
    ]?.focus();

    fill(next);
  };

  const handleResend = async () => {
    if (seconds > 0 || loading) return;

    setError("");

    try {
      await sendOtp(email);
      setSeconds(RESEND_SECONDS);
      reset();
    } catch (err) {
      setError(
        apiMessage(
          err,
          isArabic
            ? "تعذّرت إعادة إرسال الرمز. حاولي مرة أخرى."
            : "Couldn’t resend the code. Please try again."
        )
      );
    }
  };

  return (
    <div
      className={`cd-overlay ${isArabic ? "rtl" : ""}`}
      dir={isArabic ? "rtl" : "ltr"}
      onMouseDown={(e) =>
        e.target === e.currentTarget && onClose()
      }
    >
      <div
        className="cd-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="otp-title"
      >
        <button
          type="button"
          className="cd-modal-x"
          onClick={onClose}
          aria-label={isArabic ? "إغلاق" : "Close"}
        >
          <Icon name="x" size={14} />
        </button>

        <div className="cd-modal-icon">
          <Icon name="mail" size={26} />
        </div>

        <h2 id="otp-title">
          {isArabic
            ? "أدخلي رمز التحقق"
            : "Enter Verification Code"}
        </h2>

        <p className="cd-modal-text">
          {isArabic
            ? "بعتنالك رمز تحقق مكوّن من 4 أرقام على بريدك الإلكتروني:"
            : "We’ve sent a 4-digit verification code to your email:"}
          <strong>{email}</strong>
        </p>

        <div className="cd-otp" onPaste={handlePaste}>
          {digits.map((digit, index) => (
            <input
              key={index}
              ref={(element) => {
                inputs.current[index] = element;
              }}
              type="text"
              inputMode="numeric"
              autoComplete={
                index === 0 ? "one-time-code" : "off"
              }
              maxLength={1}
              value={digit}
              disabled={loading}
              onChange={(e) =>
                handleChange(index, e.target.value)
              }
              onKeyDown={(e) =>
                handleKeyDown(index, e)
              }
              onFocus={(e) => e.target.select()}
              className={error ? "has-error" : ""}
              aria-label={
                isArabic
                  ? `الخانة ${index + 1}`
                  : `Digit ${index + 1}`
              }
            />
          ))}
        </div>

        {error && (
          <p className="cd-error cd-center" role="alert">
            {error}
          </p>
        )}

        <p className="cd-resend">
          {isArabic
            ? "موصلش رمز التحقق؟"
            : "Didn’t receive OTP?"}{" "}
          {seconds > 0 ? (
            <strong>
              {isArabic
                ? `إعادة الإرسال خلال 00:${String(seconds).padStart(2, "0")}`
                : `Resend in 00:${String(seconds).padStart(2, "0")}`}
            </strong>
          ) : (
            <button
              type="button"
              className="cd-link"
              onClick={handleResend}
            >
              {isArabic ? "إعادة الإرسال" : "Resend"}
            </button>
          )}
        </p>

        <div className="cd-modal-actions">
          <button
            type="button"
            className="cd-btn ghost"
            onClick={onClose}
          >
            {isArabic ? "إلغاء" : "Cancel"}
          </button>

          <button
            type="button"
            className="cd-btn primary"
            disabled={
              loading || digits.some((digit) => !digit)
            }
            onClick={() => submit(digits.join(""))}
          >
            {loading
              ? isArabic
                ? "جارٍ التأكيد…"
                : "Confirming…"
              : isArabic
                ? "تأكيد ومتابعة"
                : "Confirm & Continue"}
          </button>
        </div>
      </div>
    </div>
  );
}
