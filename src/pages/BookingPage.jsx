
import { useState, useEffect } from "react";
import { X } from "lucide-react";

import Navbar from "../components/Navbar";
import DatePicker from "../components/DatePicker";
import TimeSlots from "../components/TimeSlots";
import LanguageSelect from "../components/LanguageSelect";
import MuseumSelect from "../components/MuseumSelect";
import TicketSelector from "../components/TicketSelector";
import BookingSummary from "../components/BookingSummary";

import axiosClient from "../api/axiosClient";
import { getBookingAvailability } from "../services/bookingService";

import {
  TICKET_TYPES,
  VISITOR_TYPES,
  formatTimeRange,
} from "../data/bookingData";

import { useLanguage } from "../context/LanguageContext";
import "../styles/BookingPage.css";

const BASE = import.meta.env.BASE_URL;
const STORAGE_KEY = "atharBooking";

const EMPTY_COUNTS = {
  adult: 0,
  child: 0,
  student: 0,
};

const API_TOUR_TYPES = {
  museum: "regular",
  robot: "robot",
  self: "self_guided",
};

const createEmptyCountsByNationality = () => ({
  egyptian: { ...EMPTY_COUNTS },
  other: { ...EMPTY_COUNTS },
  expatriate: { ...EMPTY_COUNTS },
});

const createEmptyBookingState = (museum = "") => ({
  museum,
  museumId: null,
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

  if (/am|pm/i.test(time) || time.includes("-")) {
    return time;
  }

  const [hours, minutes] = time.split(":").map(Number);

  if (!Number.isFinite(hours) || !Number.isFinite(minutes)) {
    return time;
  }

  const period = hours >= 12 ? "PM" : "AM";
  const displayHour = hours % 12 || 12;

  return `${String(displayHour).padStart(2, "0")}:${String(
    minutes
  ).padStart(2, "0")} ${period}`;
};

const readSavedBooking = () => {
  try {
    const saved = JSON.parse(
      sessionStorage.getItem(STORAGE_KEY) || "null"
    );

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

const getSavedCounts = (savedBooking, nationality) => {
  const result = createEmptyCountsByNationality();

  const savedCounts =
    savedBooking?.countsByNationality?.[nationality] ||
    savedBooking?.counts ||
    {};

  result[nationality] = {
    ...EMPTY_COUNTS,
    ...savedCounts,
  };

  return result;
};

const getInitialBookingsByType = (savedBooking) => {
  const result = {
    museum: createEmptyBookingState(),
    robot: createEmptyBookingState(),
    self: createEmptyBookingState(),
  };

  const savedTypeId = savedBooking?.typeId;

  if (!result[savedTypeId]) {
    return result;
  }

  const savedNationality = [
    "egyptian",
    "other",
    "expatriate",
  ].includes(savedBooking.nationality)
    ? savedBooking.nationality
    : "egyptian";

  result[savedTypeId] = {
    museum: savedBooking.museum || "",
    museumId: savedBooking.museumId || null,
    date: parseSavedDate(savedBooking.date),
    time: savedBooking.time || "",
    languageSelected: savedBooking.language || "",
    nationality: savedNationality,
    countsByNationality: getSavedCounts(
      savedBooking,
      savedNationality
    ),
  };

  return result;
};

const getApiNationality = (nationality) => {
  return nationality === "other" ? "foreigner" : nationality;
};

const normalizeMuseums = (responseData) => {
  if (Array.isArray(responseData)) {
    return responseData;
  }

  if (Array.isArray(responseData?.museums)) {
    return responseData.museums;
  }

  return [];
};

export default function BookingPage() {
  const { language } = useLanguage();
  const isArabic = language === "AR";

  const translations = {
    EN: {
      loadingMuseums: "Could not load museums.",
      loadingAvailability: "Could not load availability and pricing.",
      museum: "Museum",
      date: "Date",
      time: "Time",
      availableTime: "Available time",
      language: "Language",
      tickets: "Tickets",
      bookingData: "Booking data",
      ticketPrices: "Ticket prices",
      bookingCapacity: "Booking capacity",
      nationalityData: "Nationality data",
      availableNationality: "Available nationality",
      paymentMethods: "Available payment methods",
      maximumPeople: (limit) => `Maximum ${limit} people`,
      bookTicket: "Book Your Ticket",
      selectTicketType: "Select Ticket Type",
      ticketType: "Ticket type",
      selectMuseum: "Select Museum",
      selectLanguage: "Select Language",
      selectVisitDate: "Select Visit Date",
      selectVisitTime: "Select Visit Time",
      close: "Close",
      limitTitle: "Booking Limit Reached",
      limitMessage: (limit) => `The maximum number of people allowed for this ticket type is ${limit} per booking. You cannot add more visitors.`,
      ok: "OK",
      important: "Important Information",
      instructionsSubtitle: "Important guidelines before completing your booking",
      transferTitle: "Transferability and Refunds:",
      transferText: "All booked tickets are non-transferable and non-refundable, unless a request is submitted at least 48 hours prior to the scheduled tour time.",
      photographyTitle: "Photography & Video:",
      photographyText: "Personal cameras and mobile phones are permitted except in designated areas. Commercial use requires written permission.",
      prohibitedTitle: "Prohibited Items:",
      prohibitedText: "Flash photography, tripods, selfie sticks, drones, and live streaming are not allowed.",
      groupTitle: "Group & School Bookings:",
      groupText: "For group and school bookings, please contact the museum administration.",
      continue: "Continue to Booking ›",
      visitors: { adult: "Adult", child: "Child", student: "Student" },
      ticketNames: {
        museum: "Museum Ticket",
        robot: "Robot Tour",
        self: "Self Guided Tour",
      },
    },
    AR: {
      loadingMuseums: "تعذر تحميل قائمة المتاحف.",
      loadingAvailability: "تعذر تحميل بيانات المواعيد والأسعار.",
      museum: "المتحف",
      date: "التاريخ",
      time: "الوقت",
      availableTime: "موعد متاح",
      language: "اللغة",
      tickets: "التذاكر",
      bookingData: "بيانات الحجز",
      ticketPrices: "أسعار التذاكر",
      bookingCapacity: "سعة الحجز",
      nationalityData: "بيانات الجنسيات",
      availableNationality: "الجنسية المتاحة",
      paymentMethods: "طرق الدفع المتاحة",
      maximumPeople: (limit) => `الحد الأقصى ${limit} شخص`,
      bookTicket: "احجز تذكرتك",
      selectTicketType: "اختر نوع التذكرة",
      ticketType: "نوع التذكرة",
      selectMuseum: "اختر المتحف",
      selectLanguage: "اختر اللغة",
      selectVisitDate: "اختر تاريخ الزيارة",
      selectVisitTime: "اختر وقت الزيارة",
      close: "إغلاق",
      limitTitle: "وصلت للحد الأقصى للحجز",
      limitMessage: (limit) => `الحد الأقصى لهذا النوع من التذاكر هو ${limit} شخصًا في الحجز الواحد. لا يمكنك إضافة أشخاص آخرين.`,
      ok: "حسنًا",
      important: "معلومات مهمة",
      instructionsSubtitle: "إرشادات مهمة قبل إتمام الحجز",
      transferTitle: "تحويل التذاكر واسترداد الأموال:",
      transferText: "جميع التذاكر المحجوزة غير قابلة للتحويل أو الاسترداد، إلا إذا تم تقديم الطلب قبل موعد الجولة المحدد بـ 48 ساعة على الأقل.",
      photographyTitle: "التصوير والفيديو:",
      photographyText: "يُسمح باستخدام الكاميرات الشخصية والهواتف المحمولة، باستثناء المناطق المخصصة. ويتطلب الاستخدام التجاري إذنًا كتابيًا.",
      prohibitedTitle: "الأغراض المحظورة:",
      prohibitedText: "يُمنع التصوير بالفلاش، واستخدام الحوامل الثلاثية، وعصي السيلفي، والطائرات بدون طيار، والبث المباشر.",
      groupTitle: "حجوزات المجموعات والمدارس:",
      groupText: "للحجوزات الجماعية والمدرسية، يُرجى التواصل مع إدارة المتحف.",
      continue: "متابعة الحجز",
      visitors: { adult: "بالغ", child: "طفل", student: "طالب" },
      ticketNames: {
        museum: "تذكرة المتحف",
        robot: "جولة الروبوت",
        self: "جولة ذاتية",
      },
    },
    ES: {
      loadingMuseums: "No se pudo cargar la lista de museos.",
      loadingAvailability: "No se pudieron cargar la disponibilidad y los precios.",
      museum: "Museo",
      date: "Fecha",
      time: "Hora",
      availableTime: "Horario disponible",
      language: "Idioma",
      tickets: "Entradas",
      bookingData: "Datos de la reserva",
      ticketPrices: "Precios de las entradas",
      bookingCapacity: "Capacidad de reserva",
      nationalityData: "Datos de nacionalidad",
      availableNationality: "Nacionalidad disponible",
      paymentMethods: "Métodos de pago disponibles",
      maximumPeople: (limit) => `Máximo ${limit} personas`,
      bookTicket: "Reserva tu entrada",
      selectTicketType: "Selecciona el tipo de entrada",
      ticketType: "Tipo de entrada",
      selectMuseum: "Selecciona un museo",
      selectLanguage: "Selecciona el idioma",
      selectVisitDate: "Selecciona la fecha de visita",
      selectVisitTime: "Selecciona la hora de visita",
      close: "Cerrar",
      limitTitle: "Se alcanzó el límite de reserva",
      limitMessage: (limit) => `El número máximo de personas permitido para este tipo de entrada es ${limit} por reserva. No puedes añadir más visitantes.`,
      ok: "Aceptar",
      important: "Información importante",
      instructionsSubtitle: "Indicaciones importantes antes de completar la reserva",
      transferTitle: "Transferencias y reembolsos:",
      transferText: "Todas las entradas reservadas no son transferibles ni reembolsables, salvo que se presente una solicitud al menos 48 horas antes de la hora programada de la visita.",
      photographyTitle: "Fotografía y vídeo:",
      photographyText: "Se permiten cámaras personales y teléfonos móviles, excepto en las zonas designadas. El uso comercial requiere autorización por escrito.",
      prohibitedTitle: "Artículos prohibidos:",
      prohibitedText: "No se permite la fotografía con flash, trípodes, palos para selfies, drones ni transmisiones en directo.",
      groupTitle: "Reservas para grupos y escuelas:",
      groupText: "Para reservas de grupos y escuelas, ponte en contacto con la administración del museo.",
      continue: "Continuar con la reserva ›",
      visitors: { adult: "Adulto", child: "Niño", student: "Estudiante" },
      ticketNames: {
        museum: "Entrada al museo",
        robot: "Visita con robot",
        self: "Visita autoguiada",
      },
    },
    IT: {
      loadingMuseums: "Impossibile caricare l'elenco dei musei.",
      loadingAvailability: "Impossibile caricare disponibilità e prezzi.",
      museum: "Museo",
      date: "Data",
      time: "Orario",
      availableTime: "Orario disponibile",
      language: "Lingua",
      tickets: "Biglietti",
      bookingData: "Dati della prenotazione",
      ticketPrices: "Prezzi dei biglietti",
      bookingCapacity: "Capacità di prenotazione",
      nationalityData: "Dati sulla nazionalità",
      availableNationality: "Nazionalità disponibile",
      paymentMethods: "Metodi di pagamento disponibili",
      maximumPeople: (limit) => `Massimo ${limit} persone`,
      bookTicket: "Prenota il tuo biglietto",
      selectTicketType: "Seleziona il tipo di biglietto",
      ticketType: "Tipo di biglietto",
      selectMuseum: "Seleziona un museo",
      selectLanguage: "Seleziona la lingua",
      selectVisitDate: "Seleziona la data della visita",
      selectVisitTime: "Seleziona l'orario della visita",
      close: "Chiudi",
      limitTitle: "Limite di prenotazione raggiunto",
      limitMessage: (limit) => `Il numero massimo di persone consentito per questo tipo di biglietto è ${limit} per prenotazione. Non puoi aggiungere altri visitatori.`,
      ok: "OK",
      important: "Informazioni importanti",
      instructionsSubtitle: "Indicazioni importanti prima di completare la prenotazione",
      transferTitle: "Trasferibilità e rimborsi:",
      transferText: "Tutti i biglietti prenotati non sono trasferibili né rimborsabili, a meno che la richiesta non venga presentata almeno 48 ore prima dell'orario previsto per la visita.",
      photographyTitle: "Fotografia e video:",
      photographyText: "Sono consentite fotocamere personali e telefoni cellulari, tranne nelle aree designate. L'uso commerciale richiede un'autorizzazione scritta.",
      prohibitedTitle: "Oggetti vietati:",
      prohibitedText: "Non sono consentiti flash, treppiedi, bastoni per selfie, droni e dirette streaming.",
      groupTitle: "Prenotazioni per gruppi e scuole:",
      groupText: "Per le prenotazioni di gruppi e scuole, contatta l'amministrazione del museo.",
      continue: "Continua con la prenotazione ›",
      visitors: { adult: "Adulto", child: "Bambino", student: "Studente" },
      ticketNames: {
        museum: "Biglietto del museo",
        robot: "Tour con robot",
        self: "Visita autonoma",
      },
    },
  };

  const t = translations[language] || translations.EN;

  const params = new URLSearchParams(window.location.search);
  const requestedMuseumId =
    Number(params.get("museumId")) || null;

  const [savedBooking] = useState(() => readSavedBooking());

  const initialTypeId = TICKET_TYPES.some(
    (ticket) => ticket.id === savedBooking?.typeId
  )
    ? savedBooking.typeId
    : "museum";

  const [showInstructions, setShowInstructions] = useState(
    () => !savedBooking
  );
  const [showLimitWarning, setShowLimitWarning] = useState(false);

  const [typeId, setTypeId] = useState(initialTypeId);

  const [bookingsByType, setBookingsByType] = useState(() =>
    getInitialBookingsByType(savedBooking)
  );

  const currentBooking = bookingsByType[typeId];

  const {
    museum,
    museumId: currentMuseumId,
    date,
    time,
    languageSelected,
    nationality,
    countsByNationality,
  } = currentBooking;

  const counts =
    countsByNationality[nationality] || { ...EMPTY_COUNTS };

  const totalPeopleSelectedNationality = VISITOR_TYPES.reduce(
    (total, visitor) =>
      total + Number(counts[visitor.id] || 0),
    0
  );

  const [museums, setMuseums] = useState([]);
  const [museumsLoading, setMuseumsLoading] = useState(true);
  const [museumsError, setMuseumsError] = useState("");

  const [availability, setAvailability] = useState(null);
  const [availabilityLoading, setAvailabilityLoading] =
    useState(false);
  const [availabilityError, setAvailabilityError] = useState("");

  const type =
    TICKET_TYPES.find((ticket) => ticket.id === typeId) ||
    TICKET_TYPES[0];

  const selectedMuseum =
    museums.find(
      (item) => Number(item.id) === Number(currentMuseumId)
    ) ||
    museums.find((item) => item.name === museum) ||
    null;

  const museumLocked =
    Boolean(requestedMuseumId) &&
    typeId === initialTypeId;

  // تحميل قائمة المتاحف من الـ Backend
  useEffect(() => {
    let cancelled = false;

    const fetchMuseums = async () => {
      setMuseumsLoading(true);
      setMuseumsError("");

      try {
        const response = await axiosClient.get("/api/museums");
        const list = normalizeMuseums(response.data);

        if (cancelled) return;

        setMuseums(list);

        if (requestedMuseumId) {
          const requestedMuseum = list.find(
            (item) => Number(item.id) === requestedMuseumId
          );

          if (requestedMuseum) {
            setBookingsByType((previous) => {
              const previousBooking = previous[initialTypeId];

              const museumChanged =
                Number(previousBooking.museumId) !==
                Number(requestedMuseum.id);

              return {
                ...previous,
                [initialTypeId]: {
                  ...previousBooking,
                  museum: requestedMuseum.name,
                  museumId: requestedMuseum.id,
                  date: museumChanged
                    ? null
                    : previousBooking.date,
                  time: museumChanged
                    ? ""
                    : previousBooking.time,
                },
              };
            });
          }
        }
      } catch (error) {
        if (!cancelled) {
          setMuseums([]);
          setMuseumsError(
            error.response?.data?.message ||
              t.loadingMuseums
          );
        }
      } finally {
        if (!cancelled) {
          setMuseumsLoading(false);
        }
      }
    };

    fetchMuseums();

    return () => {
      cancelled = true;
    };
  }, [requestedMuseumId, initialTypeId, language]);

  const updateCurrentBooking = (updates) => {
    setBookingsByType((previous) => ({
      ...previous,
      [typeId]: {
        ...previous[typeId],
        ...updates,
      },
    }));
  };

  // الحد الأقصى للحجز من استجابة الـ API
  const apiBookingLimit = Number(
    availability?.maxPeople ?? availability?.maxGroupSize
  );

  const hasBookingLimit =
    Number.isFinite(apiBookingLimit) && apiBookingLimit > 0;

  const bookingLimit = hasBookingLimit
    ? apiBookingLimit
    : null;

  const isOverBookingLimit =
    hasBookingLimit &&
    totalPeopleSelectedNationality > bookingLimit;

  // المواعيد مصدرها الوحيد هو الـ Backend
  const displayedSlots = (availability?.times || []).map(
    (slot) => ({
      ...slot,
      value: slot.time,
      label: slot.label || slot.rangeLabel || slot.time,
      available: slot.available === true,
    })
  );

  // تحميل المواعيد والأسعار والسعة وطرق الدفع واللغات
  useEffect(() => {
    if (!selectedMuseum?.id || !date) {
      setAvailability(null);
      setAvailabilityError("");
      setAvailabilityLoading(false);
      return;
    }

    let cancelled = false;

    const fetchAvailability = async () => {
      setAvailability(null);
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
              t.loadingAvailability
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
  }, [selectedMuseum?.id, date, typeId, language]);

  const totalTickets = totalPeopleSelectedNationality;

  // الأسعار والعملات من الـ API
  const apiNationality = getApiNationality(nationality);
  const priceTable = availability?.priceTable || {};
  const currencies = availability?.currencies || {};

  const selectedPriceTable =
    priceTable[apiNationality] || {};

  const currency =
    currencies[apiNationality] ||
    selectedPriceTable.currency ||
    "";

  const selectedVisitorTypes = VISITOR_TYPES.filter(
    (visitor) => Number(counts[visitor.id] || 0) > 0
  );

  const hasPrices =
    Boolean(availability) &&
    selectedVisitorTypes.every((visitor) => {
      const price = selectedPriceTable[visitor.id];

      return (
        price !== undefined &&
        price !== null &&
        Number.isFinite(Number(price))
      );
    });

  const ticketPrice = hasPrices
    ? selectedVisitorTypes.reduce(
        (sum, visitor) =>
          sum +
          Number(counts[visitor.id] || 0) *
            Number(selectedPriceTable[visitor.id]),
        0
      )
    : 0;

  const visitorsText = VISITOR_TYPES.filter(
    (visitor) => Number(counts[visitor.id] || 0) > 0
  )
    .map((visitor) => {
      const label = isArabic
        ? visitor.labelAr
        : t.visitors[visitor.id] || visitor.label;

      return `${label} ${counts[visitor.id]}`;
    })
    .join(isArabic ? "، " : ", ");

  const selectedSlot = availability?.times?.find(
    (slot) => slot.time === time
  );

  const selectedTimeAvailable =
    selectedSlot?.available === true;

  const hasNationalityOptions =
    Array.isArray(availability?.nationalities) &&
    availability.nationalities.length > 0;

  const selectedNationalityOption =
    availability?.nationalities?.find((item) => {
      const code = item.code || item.id;
      return getApiNationality(nationality) === code;
    });

  const selectedNationalityExists =
    Boolean(selectedNationalityOption);

  const nationalityLabel = selectedNationalityOption
    ? isArabic
      ? selectedNationalityOption.nameAr ||
        selectedNationalityOption.name ||
        nationality
      : selectedNationalityOption.name ||
        selectedNationalityOption.label ||
        nationality
    : nationality;

  const selectedLanguageOption =
    availability?.languages?.find(
      (item) =>
        (item.code || item.id) === languageSelected
    );

  const languageLabel = selectedLanguageOption
    ? isArabic
      ? selectedLanguageOption.nameAr ||
        selectedLanguageOption.name ||
        languageSelected
      : selectedLanguageOption.name ||
        selectedLanguageOption.label ||
        languageSelected
    : languageSelected;

  // طرق الدفع لازم تكون موجودة في استجابة الـ API
  const paymentMethods = Array.isArray(
    availability?.paymentMethods
  )
    ? availability.paymentMethods.filter(
        (item) =>
          item &&
          typeof item.code === "string" &&
          item.code.trim() !== ""
      )
    : [];

  const hasPaymentMethods = paymentMethods.length > 0;

  const missing = [
    !selectedMuseum &&
      t.museum,

    !date && t.date,

    !time && t.time,

    time &&
      !selectedTimeAvailable &&
      t.availableTime,

    type.needsLanguage &&
      !languageSelected &&
      t.language,

    totalTickets === 0 &&
      t.tickets,

    !availability &&
      t.bookingData,

    totalTickets > 0 &&
      !hasPrices &&
      t.ticketPrices,

    !hasBookingLimit &&
      t.bookingCapacity,

    !hasNationalityOptions &&
      t.nationalityData,

    hasNationalityOptions &&
      !selectedNationalityExists &&
      t.availableNationality,

    !hasPaymentMethods &&
      t.paymentMethods,

    isOverBookingLimit &&
      t.maximumPeople(bookingLimit),
  ].filter(Boolean);

  const canContinue =
    missing.length === 0 &&
    !availabilityLoading &&
    !availabilityError &&
    !museumsLoading &&
    !museumsError;

  const handleTypeChange = (id) => {
    setTypeId(id);
    setShowLimitWarning(false);
    setAvailability(null);
    setAvailabilityError("");
  };

  const handleDateChange = (newDate) => {
    updateCurrentBooking({
      date: newDate,
      time: "",
    });

    setAvailability(null);
    setAvailabilityError("");
  };

  const handleMuseumChange = (selectedMuseumItem) => {
    if (!selectedMuseumItem?.id) return;

    updateCurrentBooking({
      museum: selectedMuseumItem.name,
      museumId: selectedMuseumItem.id,
      date: null,
      time: "",
    });

    setAvailability(null);
    setAvailabilityError("");
  };

  const handleTimeChange = (newTime) => {
    const slot = availability?.times?.find(
      (item) => item.time === newTime
    );

    if (!slot || slot.available !== true) return;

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
    if (
      !["egyptian", "other", "expatriate"].includes(
        newNationality
      )
    ) {
      return;
    }

    updateCurrentBooking({
      nationality: newNationality,
      countsByNationality: {
        ...createEmptyCountsByNationality(),
      },
    });

    setShowLimitWarning(false);
  };

  const handleCountChange = (id, value) => {
    const currentCount = Number(counts[id] || 0);
    const nextValue = Math.max(0, Number(value) || 0);

    const nextTotalPeople =
      totalPeopleSelectedNationality -
      currentCount +
      nextValue;

    if (nextValue < currentCount) {
      setBookingsByType((previous) => ({
        ...previous,
        [typeId]: {
          ...previous[typeId],
          countsByNationality: {
            ...previous[typeId].countsByNationality,
            [nationality]: {
              ...previous[typeId].countsByNationality[nationality],
              [id]: nextValue,
            },
          },
        },
      }));

      return;
    }

    if (!hasBookingLimit) return;

    if (nextValue > currentCount && nextTotalPeople > bookingLimit) {
      setShowLimitWarning(true);
      return;
    }

    setShowLimitWarning(false);

    setBookingsByType((previous) => ({
      ...previous,
      [typeId]: {
        ...previous[typeId],
        countsByNationality: {
          ...previous[typeId].countsByNationality,
          [nationality]: {
            ...previous[typeId].countsByNationality[nationality],
            [id]: nextValue,
          },
        },
      },
    }));
  };

  const handleContinue = () => {
    if (!canContinue) return;

    const serviceFee = Number((ticketPrice * 0.03).toFixed(2));
    const finalTotal = Number(
      (ticketPrice + serviceFee).toFixed(2)
    );

    const timeLabel =
      selectedSlot?.rangeLabel ||
      selectedSlot?.label ||
      formatTimeRange(
        toDisplayTime(time),
        type.durationHours
      );

    const cleanCountsByNationality =
      createEmptyCountsByNationality();

    cleanCountsByNationality[nationality] = {
      ...counts,
    };

    const bookingData = {
      ...savedBooking,

      museum: selectedMuseum.name,
      museumId: selectedMuseum.id,

      type: type.label,
      typeId,

      date: formatApiDate(date),
      time,
      timeLabel,
      durationHours: type.durationHours,

      nationality,
      apiNationality,

      language: type.needsLanguage
        ? languageSelected
        : null,

      counts: { ...counts },
      countsByNationality: cleanCountsByNationality,

      visitorsText,

      ticketPrice,
      serviceFee,
      total: finalTotal,
      currency,

      // حفظ طرق الدفع القادمة من الـ Backend
      // كل طريقة محفوظة بالـ code والاسم كما رجعوا من السيرفر
      paymentMethods: paymentMethods.map((item) => ({
        code: item.code,
        name: item.name || item.code,
      })),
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
          showInstructions
            ? "booking__page-content--blurred"
            : ""
        }`}
      >
        <Navbar variant="booking" />

        <div className="booking__inner">
          <div className="booking__stage">
            <h1 className="booking__page-title">
              {t.bookTicket}
            </h1>

            <div className="booking__body">
              <section className="booking__card">
                <h2 className="booking__label">
                  {t.selectTicketType}
                </h2>

                <div
                  className="booking__types"
                  role="radiogroup"
                  aria-label={
                    t.ticketType
                  }
                >
                  {TICKET_TYPES.map((ticket) => (
                    <button
                      key={ticket.id}
                      type="button"
                      role="radio"
                      aria-checked={typeId === ticket.id}
                      className={`booking__type ${
                        typeId === ticket.id
                          ? "is-selected"
                          : ""
                      }`}
                      onClick={() =>
                        handleTypeChange(ticket.id)
                      }
                    >
                      <span className="booking__radio" />
                      {isArabic
                        ? ticket.labelAr
                        : t.ticketNames[ticket.id] || ticket.label}
                    </button>
                  ))}
                </div>

                <div className="booking__redesign-fields">
                  <div
                    className={`booking__museum-lang ${
                      type.needsLanguage
                        ? "has-language"
                        : ""
                    }`}
                  >
                    <div className="booking__museum">
                      <h2 className="booking__label">
                        {t.selectMuseum}
                      </h2>

                      <div className="booking__field">
                        <MuseumSelect
                          value={selectedMuseum}
                          onChange={handleMuseumChange}
                          museums={museums}
                          loading={museumsLoading}
                          error={Boolean(museumsError)}
                          locked={museumLocked}
                        />

                        {museumsError && (
                          <p role="alert">
                            {museumsError}
                          </p>
                        )}
                      </div>
                    </div>

                    {type.needsLanguage && (
                      <div className="booking__lang">
                        <h2 className="booking__label">
                          {t.selectLanguage}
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
                        {t.selectVisitDate}
                      </h2>

                      <DatePicker
                        value={date}
                        onChange={handleDateChange}
                      />
                    </div>

                    <div className="booking__time">
                      <h2 className="booking__label">
                        {t.selectVisitTime}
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
                        onNationalityChange={
                          handleNationalityChange
                        }
                        counts={counts}
                        onCountChange={handleCountChange}
                        onViewDiscounts={() =>
                          setShowInstructions(true)
                        }
                        priceTable={priceTable}
                        currencies={currencies}
                        nationalities={
                          availability?.nationalities || []
                        }
                      />
                    </div>
                  </div>
                </div>
              </section>

              <BookingSummary
                museum={selectedMuseum?.name || museum}
                date={date}
                time={time ? toDisplayTime(time) : ""}
                typeId={typeId}
                language={languageSelected}
                languageLabel={languageLabel}
                showLanguage={type.needsLanguage}
                visitorsText={visitorsText}
                total={ticketPrice}
                currency={currency}
                nationality={nationality}
                nationalityLabel={nationalityLabel}
                missing={missing}
                disabled={!canContinue}
                onContinue={handleContinue}
              />
            </div>
          </div>
        </div>
      </div>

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
              aria-label={t.close}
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
              {t.limitTitle}
            </h2>

            <p
              style={{
                margin: "0 0 22px",
                color: "#657080",
                fontSize: "15px",
                lineHeight: 1.7,
              }}
            >
              {t.limitMessage(bookingLimit)}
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
              {t.ok}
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
              aria-label={t.close}
            >
              <X size={17} />
            </button>

            <h2 id="instructions-title">
              {t.important}
            </h2>

            <p className="booking-instructions__subtitle">
              {t.instructionsSubtitle}
            </p>

            <div className="booking-instructions__item">
              <strong>
                {t.transferTitle}
              </strong>{" "}
              {t.transferText}
            </div>

            <div className="booking-instructions__item">
              <strong>
                {t.photographyTitle}
              </strong>{" "}
              {t.photographyText}
            </div>

            <div className="booking-instructions__item">
              <strong>
                {t.prohibitedTitle}
              </strong>{" "}
              {t.prohibitedText}
            </div>

            <div className="booking-instructions__item">
              <strong>
                {t.groupTitle}
              </strong>{" "}
              {t.groupText}
            </div>

            <button
              type="button"
              className="booking-instructions__continue"
              onClick={() => setShowInstructions(false)}
            >
              {t.continue}
            </button>
          </section>
        </div>
      )}
    </main>
  );
}
const BOOKING_LIMITS = {
  museum: 30,
  self: 30,
  robot: 10,
};