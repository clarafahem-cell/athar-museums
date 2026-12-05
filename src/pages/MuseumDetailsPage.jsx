
import { useEffect, useState } from "react";
import { ArrowLeft, ArrowRight, MapPin } from "lucide-react";
import axiosClient from "../api/axiosClient";
import { useLanguage } from "../context/LanguageContext";
import "../styles/MuseumDetailsPage.css";
import "../styles/MuseumDetailsContent.css";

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
      <span>
        {isArabic ? "العودة إلى المتاحف" : "Back to Museums"}
      </span>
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
              ? isArabic
                ? "جاري تحميل تفاصيل المتحف..."
                : "Loading museum details..."
              : error
                ? isArabic
                  ? "حدث خطأ أثناء تحميل بيانات المتحف. حاول مرة أخرى."
                  : "Failed to load museum details. Please try again."
                : isArabic
                  ? "المتحف غير موجود."
                  : "Museum not found."}
          </p>
        </main>
      </div>
    );
  }

  const name = museum.name || "";
  const city = museum.city || "";
  const type = museum.category || museum.type || "";
  const description = museum.description || "";
  const hours = museum.openingHours || (isArabic ? "غير متاح" : "Not available");

  const startingPrice =
    museum.startingPrice !== null &&
    museum.startingPrice !== undefined
      ? `${museum.startingPrice} ${museum.currency || ""}`.trim()
      : isArabic
        ? "غير متاح"
        : "Not available";

  const images = Array.isArray(museum.images)
    ? museum.images.filter(Boolean).slice(0, 3)
    : museum.image
      ? [museum.image]
      : [];

  const { first, last } = splitTitle(name);

  const rows = [
    {
      label: isArabic ? "مواعيد الزيارة" : "Opening Hours",
      value: hours,
    },
    {
      label: isArabic ? "يبدأ سعر التذكرة من" : "Starting Price",
      value: startingPrice,
    },
    {
      label: isArabic ? "نوع المتحف" : "Museum Type",
      value: type || (isArabic ? "غير متاح" : "Not available"),
    },
    {
      label: isArabic ? "المدينة" : "City",
      value: city || (isArabic ? "غير متاح" : "Not available"),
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
                <img
                  key={`${src}-${i}`}
                  src={src}
                  alt={`${name} ${i + 1}`}
                  className={`md-img md-img--${i}`}
                />
              ))}
            </div>

            <section className="md-about">
              <h2>
                {isArabic ? "عن المتحف" : "About the Museum"}
              </h2>
              <p>{description}</p>
            </section>
          </div>

          <aside className="md-info">
            <h2>
              {isArabic ? "معلومات الزيارة" : "Visitor Info"}
            </h2>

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
              {isArabic ? "احجز زيارتك" : "Book Your Visit"}
            </a>
          </aside>
        </div>
      </main>
    </div>
  );
}

export default MuseumDetailsPage;
