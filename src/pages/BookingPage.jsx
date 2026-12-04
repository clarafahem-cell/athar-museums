import { useState, useEffect } from "react";
import { X } from "lucide-react";
import Navbar from "../components/Navbar";
import DatePicker from "../components/DatePicker";
import TimeSlots from "../components/TimeSlots";
import LanguageSelect from "../components/LanguageSelect";
import MuseumSelect from "../components/MuseumSelect";
import TicketSelector from "../components/TicketSelector";
import BookingSummary from "../components/BookingSummary";
import museums from "../data/museums";
import { getBookingAvailability } from "../services/bookingService";

import {
  PRICES,
  CURRENCY,
  TICKET_TYPES,
  VISITOR_TYPES,
  formatTimeRange,
} from "../data/bookingData";

import { useLanguage } from "../context/LanguageContext";
import "../styles/BookingPage.css";

const BASE = import.meta.env.BASE_URL;
const STORAGE_KEY = "atharBooking";

const EMPTY_COUNTS = { adult: 0, child: 0, student: 0 };

const API_TOUR_TYPES = {
  museum: "regular",
  robot: "robot",
  self: "self_guided",
};

const BOOKING_LIMITS = {
  museum: 30,
  self: 30,
  robot: 10,
};

const createEmptyCountsByNationality = () => ({
  egyptian: { ...EMPTY_COUNTS },
  other: { ...EMPTY_COUNTS },
  expatriate: { ...EMPTY_COUNTS },
});

const createEmptyBookingState = (museum = "") => ({
  museum,
  date: null,
  time: "",
  languageSelected: "",
  nationality: "egyptian",
  countsByNationality: createEmptyCountsByNationality(),
});

const formatApiDate = (date) => {
  if (!date) return "";

  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
};

const toDisplayTime = (time) => {
  if (!time) return "";

  const [hours, minutes] = time.split(":").map(Number);
  const period = hours >= 12 ? "PM" : "AM";
  const displayHour = hours % 12 || 12;

  return `${String(displayHour).padStart(2, "0")}:${String(minutes).padStart(2, "0")} ${period}`;
};

const readSavedBooking = () => {
  try {
    const saved = JSON.parse(sessionStorage.getItem(STORAGE_KEY) || "null");
    return saved && typeof saved === "object" ? saved : null;
  } catch {
    return null;
  }
};

const parseSavedDate = (value) => {
  if (!value) return null;

  const [year, month, day] = value.split("-").map(Number);

  if (!year || !month || !day) return null;

  const date = new Date(year, month - 1, day);

  return Number.isNaN(date.getTime()) ? null : date;
};

const getSavedCounts = (savedBooking) => {
  const savedCounts = savedBooking?.countsByNationality;

  if (savedCounts) {
    return {
      egyptian: {
        ...EMPTY_COUNTS,
        ...(savedCounts.egyptian || {}),
      },
      other: {
        ...EMPTY_COUNTS,
        ...(savedCounts.other || {}),
      },
      expatriate: {
        ...EMPTY_COUNTS,
        ...(savedCounts.expatriate || {}),
      },
    };
  }

  // Support bookings saved by the previous version
  const result = createEmptyCountsByNationality();
  const nationality = savedBooking?.nationality;

  if (result[nationality] && savedBooking?.counts) {
    result[nationality] = {
      ...EMPTY_COUNTS,
      ...savedBooking.counts,
    };
  }

  return result;
};

// كل نوع تذكرة له بياناته الكاملة المستقلة
const getInitialBookingsByType = (
  savedBooking,
  initialTypeId,
  preselectedMuseum
) => {
  const result = {
    museum: createEmptyBookingState(),
    robot: createEmptyBookingState(),
    self: createEmptyBookingState(),
  };

  // لو فيه حجز محفوظ، نرجع بياناته لنوع التذكرة الخاص به فقط
  if (result[savedBooking?.typeId]) {
    result[savedBooking.typeId] = {
      museum: savedBooking.museum || "",
      date: parseSavedDate(savedBooking.date),
      time: savedBooking.time || "",
      languageSelected: savedBooking.language || "",
      nationality: ["egyptian", "other", "expatriate"].includes(
        savedBooking.nationality
      )
        ? savedBooking.nationality
        : "egyptian",
      countsByNationality: getSavedCounts(savedBooking),
    };
  } else if (initialTypeId === "museum" && preselectedMuseum) {
    // لو الصفحة اتفتحت من صفحة تفاصيل متحف
    result.museum.museum = preselectedMuseum;
  }

  return result;
};

export default function BookingPage() {
  const { language } = useLanguage();
  const isArabic = language === "AR";

  const params = new URLSearchParams(window.location.search);
  const museumId = Number(params.get("museumId"));

  const preselectedMuseum = museums.find((m) => m.id === museumId);
  const museumLocked = Boolean(preselectedMuseum);

  // Read the previous booking once when the page opens
  const [savedBooking] = useState(() => readSavedBooking());

  const initialTypeId = TICKET_TYPES.some(
    (t) => t.id === savedBooking?.typeId
  )
    ? savedBooking.typeId
    : "museum";

  const [showInstructions, setShowInstructions] = useState(
    () => !savedBooking
  );
  const [showLimitWarning, setShowLimitWarning] = useState(false);

  const [typeId, setTypeId] = useState(initialTypeId);

  // كل نوع تذكرة يحتفظ بالمتحف والتاريخ والوقت واللغة والجنسية والأعداد
  const [bookingsByType, setBookingsByType] = useState(() =>
    getInitialBookingsByType(
      savedBooking,
      initialTypeId,
      preselectedMuseum?.name || ""
    )
  );

  const currentBooking = bookingsByType[typeId];

  const {
    museum,
    date,
    time,
    languageSelected,
    nationality,
    countsByNationality,
  } = currentBooking;

  const counts = countsByNationality[nationality];

  const [availability, setAvailability] = useState(null);
  const [availabilityLoading, setAvailabilityLoading] = useState(false);
  const [availabilityError, setAvailabilityError] = useState("");

  const type = TICKET_TYPES.find((t) => t.id === typeId);

  const selectedMuseum = museums.find((m) => m.name === museum);

  // تحديث بيانات النوع الحالي فقط
  const updateCurrentBooking = (updates) => {
    setBookingsByType((prev) => ({
      ...prev,
      [typeId]: {
        ...prev[typeId],
        ...updates,
      },
    }));
  };

  // حساب الأشخاص في نوع التذكرة الحالي فقط
  const totalPeopleAcrossNationalities = Object.values(
    countsByNationality
  ).reduce(
    (total, nationalityCounts) =>
      total +
      VISITOR_TYPES.reduce(
        (sum, visitor) => sum + nationalityCounts[visitor.id],
        0
      ),
    0
  );

  const bookingLimit = BOOKING_LIMITS[typeId] ?? 30;

  const isOverBookingLimit =
    totalPeopleAcrossNationalities > bookingLimit;

  // Build displayed slots from the selected museum's schedule
  const displayedSlots = (selectedMuseum?.visitTimes || []).map((slot) => {
    const apiSlot = availability?.times?.find(
      (item) => item.time === slot.time
    );

    const isSpecialDay =
      !slot.days || !date || slot.days.includes(date.getDay());

    const isRobotFull =
      typeId === "robot" &&
      apiSlot &&
      (
        apiSlot.available === false ||
        (
          apiSlot.remaining !== undefined &&
          Number(apiSlot.remaining) <= 0
        )
      );

    return {
      ...slot,
      available: isSpecialDay && !isRobotFull,
      remaining: apiSlot?.remaining,
    };
  });

  // Fetch availability in the background
  useEffect(() => {
    if (!selectedMuseum || !date) {
      setAvailability(null);
      setAvailabilityError("");
      setAvailabilityLoading(false);
      return;
    }

    let cancelled = false;

    const fetchAvailability = async () => {
      setAvailabilityError("");
      setAvailabilityLoading(true);

      try {
        const result = await getBookingAvailability({
          museumId: selectedMuseum.id,
          date: formatApiDate(date),
          tourType: API_TOUR_TYPES[typeId],
        });

        if (!cancelled) {
          setAvailability(result);
        }
      } catch (error) {
        if (!cancelled) {
          setAvailability(null);
          setAvailabilityError(
            error.response?.data?.message ||
              (isArabic
                ? "تعذر تحميل المواعيد المتاحة."
                : "Could not load available time slots.")
          );
        }
      } finally {
        if (!cancelled) {
          setAvailabilityLoading(false);
        }
      }
    };

    fetchAvailability();

    return () => {
      cancelled = true;
    };
  }, [selectedMuseum?.id, date, typeId]);

  const totalTickets = VISITOR_TYPES.reduce(
    (sum, visitor) => sum + counts[visitor.id],
    0
  );

  const ticketPrice = VISITOR_TYPES.reduce(
    (sum, visitor) =>
      sum + counts[visitor.id] * PRICES[typeId][nationality][visitor.id],
    0
  );

  const visitorsText = VISITOR_TYPES.filter(
    (visitor) => counts[visitor.id] > 0
  )
    .map((visitor) => {
      const label = isArabic ? visitor.labelAr : visitor.label;
      return `${label} ${counts[visitor.id]}`;
    })
    .join(isArabic ? "، " : ", ");

  const missing = [
    !museum && (isArabic ? "المتحف" : "Museum"),
    !date && (isArabic ? "التاريخ" : "Date"),
    !time && (isArabic ? "الوقت" : "Time"),
    type.needsLanguage &&
      !languageSelected &&
      (isArabic ? "اللغة" : "Language"),
    totalTickets === 0 && (isArabic ? "التذاكر" : "Tickets"),
    isOverBookingLimit &&
      (isArabic
        ? `الحد الأقصى ${bookingLimit} شخص`
        : `Maximum ${bookingLimit} people`),
  ].filter(Boolean);

  const canContinue = missing.length === 0;

  // تغيير نوع التذكرة لا يمسح بيانات النوع السابق أو النوع الجديد
  const handleTypeChange = (id) => {
    setTypeId(id);
    setShowLimitWarning(false);
    setAvailability(null);
    setAvailabilityError("");
    setAvailabilityLoading(false);
  };

  const handleDateChange = (newDate) => {
    updateCurrentBooking({
      date: newDate,
      time: "",
    });

    setAvailability(null);
    setAvailabilityError("");
  };

  const handleMuseumChange = (newMuseum) => {
    updateCurrentBooking({
      museum: newMuseum,
      time: "",
    });

    setAvailability(null);
    setAvailabilityError("");
  };

  const handleTimeChange = (newTime) => {
    updateCurrentBooking({
      time: newTime,
    });
  };

  const handleLanguageChange = (newLanguage) => {
    updateCurrentBooking({
      languageSelected: newLanguage,
    });
  };

  const handleNationalityChange = (newNationality) => {
    updateCurrentBooking({
      nationality: newNationality,
    });
  };

  const handleCountChange = (id, value) => {
    const currentCount = countsByNationality[nationality][id];

    // Removing a person is always allowed
    if (value < currentCount) {
      setBookingsByType((prev) => ({
        ...prev,
        [typeId]: {
          ...prev[typeId],
          countsByNationality: {
            ...prev[typeId].countsByNationality,
            [nationality]: {
              ...prev[typeId].countsByNationality[nationality],
              [id]: Math.max(0, value),
            },
          },
        },
      }));
      return;
    }

    // Check the limit for the current ticket type only
    if (
      value > currentCount &&
      totalPeopleAcrossNationalities >= bookingLimit
    ) {
      setShowLimitWarning(true);
      return;
    }

    setBookingsByType((prev) => ({
      ...prev,
      [typeId]: {
        ...prev[typeId],
        countsByNationality: {
          ...prev[typeId].countsByNationality,
          [nationality]: {
            ...prev[typeId].countsByNationality[nationality],
            [id]: value,
          },
        },
      },
    }));
  };

  const handleContinue = () => {
    if (!canContinue) return;

    const serviceFee = Number((ticketPrice * 0.03).toFixed(2));
    const finalTotal = Number((ticketPrice + serviceFee).toFixed(2));

    const bookingData = {
      ...savedBooking,
      museum,
      museumId: selectedMuseum?.id,
      type: type.label,
      typeId,
      date: formatApiDate(date),
      time,
      timeLabel: formatTimeRange(
        toDisplayTime(time),
        type.durationHours
      ),
      durationHours: type.durationHours,
      nationality,
      language: type.needsLanguage ? languageSelected : null,

      // Save the selected ticket type's counts only
      counts: { ...counts },
      countsByNationality: {
        egyptian: { ...countsByNationality.egyptian },
        other: { ...countsByNationality.other },
        expatriate: { ...countsByNationality.expatriate },
      },

      visitorsText: VISITOR_TYPES.filter(
        (visitor) => counts[visitor.id] > 0
      )
        .map((visitor) => `${visitor.label} ${counts[visitor.id]}`)
        .join(", "),
      ticketPrice,
      serviceFee,
      total: finalTotal,
      currency: CURRENCY[nationality],
    };

    sessionStorage.setItem(
      STORAGE_KEY,
      JSON.stringify(bookingData)
    );

    window.location.href = `${BASE}?page=contact-details`;
  };

  return (
    <main className="booking">
      <div
        className={`booking__page-content ${
          showInstructions ? "booking__page-content--blurred" : ""
        }`}
      >
        <Navbar variant="booking" />

        <div className="booking__inner">
          <div className="booking__stage">
            <h1 className="booking__page-title">
              {isArabic ? "احجز تذكرتك" : "Book Your Ticket"}
            </h1>

            <div className="booking__body">
              <section className="booking__card">
                <h2 className="booking__label">
                  {isArabic ? "اختر نوع التذكرة" : "Select Ticket Type"}
                </h2>

                <div
                  className="booking__types"
                  role="radiogroup"
                  aria-label={isArabic ? "نوع التذكرة" : "Ticket type"}
                >
                  {TICKET_TYPES.map((t) => (
                    <button
                      key={t.id}
                      type="button"
                      role="radio"
                      aria-checked={typeId === t.id}
                      className={`booking__type ${
                        typeId === t.id ? "is-selected" : ""
                      }`}
                      onClick={() => handleTypeChange(t.id)}
                    >
                      <span className="booking__radio" />
                      {isArabic ? t.labelAr : t.label}
                    </button>
                  ))}
                </div>

                <div className="booking__redesign-fields">
                  <div
                    className={`booking__museum-lang ${
                      type.needsLanguage ? "has-language" : ""
                    }`}
                  >
                    <div className="booking__museum">
                      <h2 className="booking__label">
                        {isArabic ? "اختر المتحف" : "Select Museum"}
                      </h2>

                      <div className="booking__field">
                        <MuseumSelect
                          value={museum}
                          onChange={handleMuseumChange}
                          locked={
                            museumLocked &&
                            typeId === initialTypeId
                          }
                        />
                      </div>
                    </div>

                    {type.needsLanguage && (
                      <div className="booking__lang">
                        <h2 className="booking__label">
                          {isArabic ? "اختر اللغة" : "Select Language"}
                        </h2>

                        <div className="booking__field">
                          <LanguageSelect
                            value={languageSelected}
                            onChange={handleLanguageChange}
                          />
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="booking__date-time">
                    <div className="booking__date">
                      <h2 className="booking__label">
                        {isArabic ? "اختر تاريخ الزيارة" : "Select Visit Date"}
                      </h2>

                      <DatePicker
                        value={date}
                        onChange={handleDateChange}
                      />
                    </div>

                    <div className="booking__time">
                      <h2 className="booking__label">
                        {isArabic ? "اختر وقت الزيارة" : "Select Visit Time"}
                      </h2>

                      <TimeSlots
                        value={time}
                        onChange={handleTimeChange}
                        typeId={typeId}
                        slots={displayedSlots}
                        loading={availabilityLoading}
                        error={availabilityError}
                      />
                    </div>
                  </div>

                  <div className="booking__ticket">
                    <div className="booking__field booking__field--tickets">
                      <TicketSelector
                        typeId={typeId}
                        nationality={nationality}
                        onNationalityChange={handleNationalityChange}
                        counts={counts}
                        onCountChange={handleCountChange}
                        onViewDiscounts={() => setShowInstructions(true)}
                      />
                    </div>
                  </div>
                </div>
              </section>

              <BookingSummary
                museum={museum}
                date={date}
                time={time ? toDisplayTime(time) : ""}
                typeId={typeId}
                language={languageSelected}
                showLanguage={type.needsLanguage}
                visitorsText={visitorsText}
                total={ticketPrice}
                nationality={nationality}
                missing={missing}
                disabled={!canContinue}
                onContinue={handleContinue}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Booking limit warning */}
      {showLimitWarning && (
        <div
          onClick={() => setShowLimitWarning(false)}
          style={{
            position: "fixed",
            inset: 0,
            zIndex: 100000,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: "20px",
            background: "rgba(20, 30, 40, 0.55)",
          }}
        >
          <section
            onClick={(event) => event.stopPropagation()}
            dir={isArabic ? "rtl" : "ltr"}
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="limit-warning-title"
            style={{
              position: "relative",
              width: "100%",
              maxWidth: "420px",
              padding: "34px 28px 28px",
              borderRadius: "16px",
              background: "#fff",
              color: "#233c59",
              textAlign: "center",
              boxShadow: "0 12px 40px rgba(0,0,0,0.22)",
            }}
          >
            <button
              type="button"
              onClick={() => setShowLimitWarning(false)}
              aria-label={isArabic ? "إغلاق" : "Close"}
              style={{
                position: "absolute",
                top: "12px",
                right: isArabic ? "auto" : "12px",
                left: isArabic ? "12px" : "auto",
                border: 0,
                background: "transparent",
                color: "#233c59",
                cursor: "pointer",
                padding: "5px",
              }}
            >
              <X size={20} />
            </button>

            <div
              style={{
                width: "54px",
                height: "54px",
                margin: "0 auto 16px",
                borderRadius: "50%",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                background: "#f7f0df",
                color: "#b18a45",
                fontSize: "28px",
                fontWeight: 700,
              }}
            >
              !
            </div>

            <h2
              id="limit-warning-title"
              style={{
                margin: "0 0 12px",
                fontSize: "22px",
                fontWeight: 700,
              }}
            >
              {isArabic ? "وصلت للحد الأقصى للحجز" : "Booking Limit Reached"}
            </h2>

            <p
              style={{
                margin: "0 0 22px",
                color: "#657080",
                fontSize: "15px",
                lineHeight: 1.7,
              }}
            >
              {isArabic
                ? `الحد الأقصى لهذا النوع من التذاكر هو ${bookingLimit} شخصًا في الحجز الواحد. لا يمكنك إضافة أشخاص آخرين.`
                : `The maximum number of people allowed for this ticket type is ${bookingLimit} per booking. You cannot add more visitors.`}
            </p>

            <button
              type="button"
              onClick={() => setShowLimitWarning(false)}
              style={{
                minWidth: "130px",
                padding: "11px 24px",
                border: 0,
                borderRadius: "8px",
                background: "#233c59",
                color: "#fff",
                fontSize: "15px",
                fontWeight: 600,
                cursor: "pointer",
              }}
            >
              {isArabic ? "حسنًا" : "OK"}
            </button>
          </section>
        </div>
      )}

      {showInstructions && (
        <div className="booking-instructions-overlay">
          <section
            className="booking-instructions"
            dir={isArabic ? "rtl" : "ltr"}
            role="dialog"
            aria-modal="true"
            aria-labelledby="instructions-title"
          >
            <button
              type="button"
              className="booking-instructions__close"
              onClick={() => setShowInstructions(false)}
              aria-label={isArabic ? "إغلاق" : "Close"}
            >
              <X size={17} />
            </button>

            <h2 id="instructions-title">
              {isArabic ? "معلومات مهمة" : "Important Information"}
            </h2>

            <p className="booking-instructions__subtitle">
              {isArabic
                ? "إرشادات المتحف المصري الكبير والزيارة"
                : "Grand Egyptian Museum & Visit Guidelines"}
            </p>

            <div className="booking-instructions__item booking-instructions__hours">
              <strong>
                {isArabic
                  ? "مواعيد فتح المتحف المصري الكبير:"
                  : "Museum Opening Hours (Grand Egyptian Museum):"}
              </strong>

              <div className="booking-instructions__hours-row">
                <span>
                  {isArabic
                    ? "الأحد، الاثنين، الثلاثاء، الخميس، الجمعة"
                    : "Sun, Mon, Tue, Thu, Fri"}
                </span>
                <strong>
                  {isArabic
                    ? "المجمع: 8:30 صباحًا - 7:00 مساءً | القاعات: 9:00 صباحًا - 6:00 مساءً"
                    : "Complex 8:30 AM - 7:00 PM - Galleries 9:00 AM - 6:00 PM"}
                </strong>
              </div>

              <div className="booking-instructions__hours-row">
                <span>
                  {isArabic ? "الأربعاء والسبت" : "Wednesday & Saturday"}
                </span>
                <strong>
                  {isArabic
                    ? "المجمع: 8:30 صباحًا - 10:00 مساءً | القاعات: 9:00 صباحًا - 9:00 مساءً"
                    : "Complex 8:30 AM - 10:00 PM - Galleries 9:00 AM - 9:00 PM"}
                </strong>
              </div>

              <em>
                {isArabic
                  ? "آخر موعد للدخول قبل موعد إغلاق القاعات بساعة."
                  : "Last entry is 1 hour before galleries closing time."}
              </em>
            </div>

            <div className="booking-instructions__item">
              <strong>
                {isArabic
                  ? "تحويل التذاكر واسترداد الأموال: جميع التذاكر المحجوزة غير قابلة للتحويل أو الاسترداد، إلا إذا تم تقديم الطلب قبل موعد الجولة المحدد بـ 48 ساعة على الأقل."
                  : "Transferability and Refunds: All booked tickets are non-transferable and non-refundable, unless a request is submitted at least 48 hours prior to the scheduled tour time."}
              </strong>
            </div>

            <div className="booking-instructions__item">
              <strong>
                {isArabic ? "التصوير والفيديو:" : "Photography & Video:"}
              </strong>
              {isArabic
                ? " يُسمح باستخدام الكاميرات الشخصية والهواتف المحمولة، باستثناء المناطق المخصصة لقاعات توت عنخ آمون. ويتطلب الاستخدام التجاري إذنًا كتابيًا."
                : " Personal cameras & mobiles are permitted except in designated Tutankhamun Galleries areas. Commercial use requires written permission."}
            </div>

            <div className="booking-instructions__item">
              <strong>
                {isArabic ? "الأغراض المحظورة:" : "Prohibited Items:"}
              </strong>
              {isArabic
                ? " يُمنع التصوير بالفلاش، واستخدام الحوامل الثلاثية، وعصي السيلفي، والطائرات بدون طيار، والبث المباشر."
                : " Flash photography, tripods, selfie sticks, drones, and live streaming are not allowed."}
            </div>

            <div className="booking-instructions__item">
              <strong>
                {isArabic
                  ? "حجوزات المجموعات والمدارس:"
                  : "Group & School Bookings:"}
              </strong>
              {isArabic
                ? " تتواصل وكالات السياحة عبر booking@gem.eg، وتتواصل المدارس عبر learning@gem.eg."
                : " Agencies contact booking@gem.eg - Schools contact learning@gem.eg"}
            </div>

            <button
              type="button"
              className="booking-instructions__continue"
              onClick={() => setShowInstructions(false)}
            >
              {isArabic ? "متابعة الحجز" : "Continue to Booking ›"}
            </button>
          </section>
        </div>
      )}
    </main>
  );
}