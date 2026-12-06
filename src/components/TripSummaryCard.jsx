
import {
  Landmark,
  Ticket,
  CalendarDays,
  Clock,
  Users,
  UserRound,
  GraduationCap,
} from "lucide-react";

import tripBanner from "../assets/images/trip-summary-banner.png";
import { TICKET_TYPES } from "../data/bookingData";
import { useLanguage } from "../context/LanguageContext";
import "../styles/TripSummaryCard.css";

const TEXT = {
  EN: {
    adults: "Adults",
    children: "Children",
    students: "Students",
    unavailable: "Not available",
    museum: "Museum",
    ticketType: "Ticket Type",
    visitDate: "Visit Date",
    startTime: "Start Time",
    summary: "Your Trip Summary",
    visitors: "Visitors",
    totalVisitors: "Total Visitors",
    total: "Total",
    imageAlt: "Ancient Egyptian temple and statue",
    locale: "en-GB",
  },

  AR: {
    adults: "البالغون",
    children: "الأطفال",
    students: "الطلاب",
    unavailable: "غير متاح",
    museum: "المتحف",
    ticketType: "نوع التذكرة",
    visitDate: "تاريخ الزيارة",
    startTime: "وقت البدء",
    summary: "ملخص رحلتك",
    visitors: "الزوار",
    totalVisitors: "إجمالي الزوار",
    total: "الإجمالي",
    imageAlt: "معبد وتمثال من مصر القديمة",
    locale: "ar-EG",
  },

  ES: {
    adults: "Adultos",
    children: "Niños",
    students: "Estudiantes",
    unavailable: "No disponible",
    museum: "Museo",
    ticketType: "Tipo de entrada",
    visitDate: "Fecha de visita",
    startTime: "Hora de inicio",
    summary: "Resumen de tu visita",
    visitors: "Visitantes",
    totalVisitors: "Total de visitantes",
    total: "Total",
    imageAlt: "Templo y estatua del antiguo Egipto",
    locale: "es-ES",
  },

  IT: {
    adults: "Adulti",
    children: "Bambini",
    students: "Studenti",
    unavailable: "Non disponibile",
    museum: "Museo",
    ticketType: "Tipo di biglietto",
    visitDate: "Data della visita",
    startTime: "Ora di inizio",
    summary: "Riepilogo della visita",
    visitors: "Visitatori",
    totalVisitors: "Totale visitatori",
    total: "Totale",
    imageAlt: "Tempio e statua dell'antico Egitto",
    locale: "it-IT",
  },
};

const TICKET_LABEL_KEYS = {
  EN: "label",
  AR: "labelAr",
  ES: "labelEs",
  IT: "labelIt",
};

function TripSummaryCard({ bookingData = {} }) {
  const { language } = useLanguage();
  const t = TEXT[language] || TEXT.EN;
  const ticketLabelKey = TICKET_LABEL_KEYS[language] || "label";

  const apiBooking = bookingData.apiResponse?.booking || {};

  const {
    type,
    date,
    time,
    counts = {},
    total,
    currency = "EGP",
  } = bookingData;

  // Prefer the museum data returned by the backend.
  const museumData = apiBooking.museum || bookingData.museum;

  // Keep museum names exactly as returned by the backend.
  const museumName =
    museumData?.name ||
    (typeof museumData === "string" ? museumData : "");

  const selectedTicket = TICKET_TYPES.find(
    (ticket) => ticket.label === type
  );

  const visitorTypes = [
    {
      label: t.adults,
      count: Number(counts.adult || 0),
      Icon: UserRound,
    },
    {
      label: t.children,
      count: Number(counts.child || 0),
      Icon: UserRound,
    },
    {
      label: t.students,
      count: Number(counts.student || 0),
      Icon: GraduationCap,
    },
  ].filter((visitor) => visitor.count > 0);

  const totalVisitors = visitorTypes.reduce(
    (sum, visitor) => sum + visitor.count,
    0
  );

  const formattedDate = date
    ? new Date(date).toLocaleDateString(t.locale, {
        day: "2-digit",
        month: "short",
        year: "numeric",
        timeZone: "UTC",
      })
    : t.unavailable;

  const details = [
    {
      label: t.museum,
      value: museumName,
      Icon: Landmark,
    },
    {
      label: t.ticketType,
      value: type
        ? selectedTicket?.[ticketLabelKey] || type
        : "",
      Icon: Ticket,
    },
    {
      label: t.visitDate,
      value: formattedDate,
      Icon: CalendarDays,
    },
    {
      label: t.startTime,
      value: time,
      Icon: Clock,
    },
  ];

  return (
    <section className="trip-summary">
      <div className="trip-summary__image">
        <img
          src={tripBanner}
          alt={t.imageAlt}
        />
      </div>

      <h2 className="trip-summary__title">
        {t.summary}
      </h2>

      <div className="trip-summary__details">
        {details.map(({ label, value, Icon }) => (
          <div className="trip-summary__detail" key={label}>
            <div className="trip-summary__icon">
              <Icon size={23} strokeWidth={2} />
            </div>

            <div className="trip-summary__text">
              <span>{label}</span>
              <strong>
                {value || t.unavailable}
              </strong>
            </div>
          </div>
        ))}
      </div>

      <div className="trip-summary__visitors">
        <h3>
          <Users size={22} fill="currentColor" />
          {t.visitors}
        </h3>

        {visitorTypes.map(({ label, count, Icon }) => (
          <div className="trip-summary__visitor" key={label}>
            <Icon size={17} />
            <span>{label}</span>
            <strong>{count}</strong>
          </div>
        ))}

        <div className="trip-summary__visitors-total">
          <Users size={21} fill="currentColor" />
          <span>{t.totalVisitors}</span>
          <strong>{totalVisitors}</strong>
        </div>
      </div>

      <div className="trip-summary__total">
        <span>{t.total}</span>
        <strong>
          {currency} {Number(total || 0).toFixed(2)}
        </strong>
      </div>

      <div className="trip-summary__decoration">
        <span />
        <span className="trip-summary__lotus">♧</span>
        <span />
      </div>
    </section>
  );
}

export default TripSummaryCard;
