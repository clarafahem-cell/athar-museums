
import { useEffect, useState } from "react";
import { ArrowLeft, ArrowRight, MapPin } from "lucide-react";
import axiosClient from "../api/axiosClient";
import { useLanguage } from "../context/LanguageContext";
import "../styles/MuseumDetailsPage.css";
import "../styles/MuseumDetailsContent.css";
import MuseumImage from "../components/MuseumImage";

const BASE = import.meta.env.BASE_URL;

function getMuseumId() {
  const params = new URLSearchParams(window.location.search);
  return Number(params.get("id")) || 1;
}

function splitTitle(name = "") {
  const words = name.trim().split(/\s+/).filter(Boolean);

  if (words.length <= 1) {
    return { first: "", last: words[0] || "" };
  }

  const last = words.pop();
  return { first: words.join(" "), last };
}

function MuseumDetailsPage() {
  const { language } = useLanguage();
  const isArabic = language === "AR";

  const translations = {
    EN: {
      back: "Back to Museums",
      loading: "Loading museum details...",
      error: "Failed to load museum details. Please try again.",
      notFound: "Museum not found.",
      unavailable: "Not available",
      openingHours: "Opening Hours",
      startingPrice: "Starting Price",
      location: "Location",
      viewMap: "View on Google Maps",
      city: "City",
      about: "About the Museum",
      visitorInfo: "Visitor Info",
      book: "Book Your Visit",
    },
    AR: {
      back: "العودة إلى المتاحف",
      loading: "جاري تحميل تفاصيل المتحف...",
      error: "حدث خطأ أثناء تحميل بيانات المتحف. حاول مرة أخرى.",
      notFound: "المتحف غير موجود.",
      unavailable: "غير متاح",
      openingHours: "مواعيد الزيارة",
      startingPrice: "يبدأ سعر التذكرة من",
      location: "الموقع",
      viewMap: "عرض على خرائط جوجل",
      city: "المدينة",
      about: "عن المتحف",
      visitorInfo: "معلومات الزيارة",
      book: "احجز زيارتك",
    },
    ES: {
      back: "Volver a los museos",
      loading: "Cargando los detalles del museo...",
      error: "No se pudieron cargar los datos del museo. Inténtalo de nuevo.",
      notFound: "Museo no encontrado.",
      unavailable: "No disponible",
      openingHours: "Horario de visita",
      startingPrice: "Precio desde",
      location: "Ubicación",
      viewMap: "Ver en Google Maps",
      city: "Ciudad",
      about: "Sobre el museo",
      visitorInfo: "Información para visitantes",
      book: "Reserva tu visita",
    },
    IT: {
      back: "Torna ai musei",
      loading: "Caricamento dei dettagli del museo...",
      error: "Impossibile caricare i dati del museo. Riprova.",
      notFound: "Museo non trovato.",
      unavailable: "Non disponibile",
      openingHours: "Orari di apertura",
      startingPrice: "Prezzo a partire da",
      location: "Posizione",
      viewMap: "Visualizza su Google Maps",
      city: "Città",
      about: "Informazioni sul museo",
      visitorInfo: "Informazioni per i visitatori",
      book: "Prenota la tua visita",
    },
  };

  const t = translations[language] || translations.EN;

  const museumId = getMuseumId();

  const [museum, setMuseum] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  const BackIcon = isArabic ? ArrowRight : ArrowLeft;

  useEffect(() => {
    const controller = new AbortController();

    const fetchMuseumDetails = async () => {
      try {
        setLoading(true);
        setError(false);
        setMuseum(null);

        const response = await axiosClient.get(
          `/api/museums/${museumId}`,
          { signal: controller.signal }
        );

        const data = response.data;
        const museumData = data?.museum || data;

        if (!museumData || !museumData.id) {
          throw new Error("Invalid museum response");
        }

        setMuseum(museumData);
      } catch (err) {
        if (
          err.name !== "CanceledError" &&
          err.name !== "AbortError"
        ) {
          setMuseum(null);
          setError(true);
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    fetchMuseumDetails();

    return () => controller.abort();
  }, [museumId]);

  const backLink = (
    <a href={`${BASE}?page=museums`} className="md-back">
      <BackIcon size={16} strokeWidth={2.2} className="md-arrow" />
      <span>{t.back}</span>
    </a>
  );

  if (loading || error || !museum) {
    return (
      <div className={`museum-details-page ${isArabic ? "rtl" : ""}`}>
        <main
          className="museum-details-content md-content"
          dir={isArabic ? "rtl" : "ltr"}
        >
          {backLink}

          <p
            style={{
              width: "100%",
              padding: "48px 16px",
              textAlign: "center",
              color: "var(--color-muted)",
            }}
          >
            {loading
              ? t.loading
              : error
                ? t.error
                : t.notFound}
          </p>
        </main>
      </div>
    );
  }

  const name = museum.name || "";
  const city = museum.city || "";
  const type = museum.category || museum.type || "";
  const description = museum.description || "";
  const hours = museum.openingHours || t.unavailable;

  const startingPrice =
    museum.startingPrice !== null &&
    museum.startingPrice !== undefined
      ? `${museum.startingPrice} ${museum.currency || ""}`.trim()
      : t.unavailable;

  const hasCoordinates =
    museum.latitude !== null &&
    museum.latitude !== undefined &&
    museum.longitude !== null &&
    museum.longitude !== undefined;

  const mapUrl = hasCoordinates
    ? `https://www.google.com/maps?q=${museum.latitude},${museum.longitude}`
    : museum.address
      ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(museum.address)}`
      : null;

const images = Array.isArray(museum.images)
  ? museum.images.filter(Boolean).slice(0, 3)
  : museum.image
    ? [museum.image]
    : [];
  const { first, last } = splitTitle(name);

  const rows = [
    {
      label: t.openingHours,
      value: hours,
    },
    {
      label: t.startingPrice,
      value: startingPrice,
    },
    {
      label: t.location,
      value: mapUrl ? (
        <a
          href={mapUrl}
          target="_blank"
          rel="noopener noreferrer"
          style={{
            color: "var(--color-gold, #B38B45)",
            textDecoration: "underline",
            cursor: "pointer",
          }}
        >
          {t.viewMap}
        </a>
      ) : (
        t.unavailable
      ),
    },
    {
      label: t.city,
      value: city || t.unavailable,
    },
  ];

  return (
    <div className={`museum-details-page ${isArabic ? "rtl" : ""}`}>
      <main
        className="museum-details-content md-content"
        dir={isArabic ? "rtl" : "ltr"}
      >
        {backLink}

        <div className="md-meta">
          <span className="md-city-pill">
            <MapPin size={12} />
            {city}
          </span>

          <span className="md-type-label">{type}</span>
        </div>

        <h1 className="md-title">
          {first} <span className="md-title-accent">{last}</span>
        </h1>

        <div className="md-layout">
          <div className="md-left">
             
<div className={`md-gallery md-gallery--${images.length}`}>
  {images.map((src, i) => (
    <MuseumImage
      key={`${src}-${i}`}
      src={src}
      alt={`${name} ${i + 1}`}
      className={`md-img md-img--${i}`}
    />
  ))}
</div>


            <section className="md-about">
              <h2>{t.about}</h2>
              <p>{description}</p>
            </section>
          </div>

          <aside className="md-info">
            <h2>{t.visitorInfo}</h2>

            <dl className="md-rows">
              {rows.map((r) => (
                <div className="md-row" key={r.label}>
                  <dt>{r.label}</dt>
                  <dd>{r.value}</dd>
                </div>
              ))}
            </dl>

            <a
              href={`${BASE}?page=booking&museumId=${museum.id}`}
              className="md-book"
            >
              {t.book}
            </a>
          </aside>
        </div>
      </main>
    </div>
  );
}

export default MuseumDetailsPage;
