import { useEffect, useState } from "react";
import "../styles/MuseumsPage.css";
import heroBg from "../assets/images/hero-bg.png";
import Hero from "../components/Hero";
import MuseumList from "../components/MuseumList";
import axiosClient from "../api/axiosClient";
import { useLanguage } from "../context/LanguageContext";

function MuseumsPage({ query = "" }) {
  const { language } = useLanguage();
  const isArabic = language === "AR";

  const translations = {
    EN: {
      loading: "Loading museums...",
      error: "Failed to load museums. Please try again.",
      empty: `No museums found for "${query}"`,
    },
    AR: {
      loading: "جاري تحميل المتاحف...",
      error: "حدث خطأ أثناء تحميل المتاحف. حاول مرة أخرى.",
      empty: `لم يتم العثور على متاحف تطابق "${query}"`,
    },
    ES: {
      loading: "Cargando museos...",
      error: "No se pudieron cargar los museos. Inténtalo de nuevo.",
      empty: `No se encontraron museos para "${query}"`,
    },
    IT: {
      loading: "Caricamento dei musei...",
      error: "Impossibile caricare i musei. Riprova.",
      empty: `Nessun museo trovato per "${query}"`,
    },
  };

  const t = translations[language] || translations.EN;

  const [museums, setMuseums] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    const controller = new AbortController();

    const fetchMuseums = async () => {
      try {
        setLoading(true);
        setError(false);

        const response = await axiosClient.get("/api/museums", {
          params: query.trim() ? { search: query.trim() } : {},
          signal: controller.signal,
        });

        const result = response.data;

        const museumsData = Array.isArray(result)
          ? result
          : result?.museums;

        if (!Array.isArray(museumsData)) {
          throw new Error("Invalid museums response");
        }

        setMuseums(museumsData);
      } catch (err) {
        if (err.name !== "CanceledError" && err.name !== "AbortError") {
          setMuseums([]);
          setError(true);
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    fetchMuseums();

    return () => controller.abort();
  }, [query]);

  return (
    <main className="museums-page">
      <div className="museums-page__bg">
        <img src={heroBg} alt="" />
      </div>

      <Hero />

      <section className="museums-page__body">
        {loading ? (
          <p
            style={{
              width: "100%",
              padding: "48px 16px",
              textAlign: "center",
              fontSize: "18px",
              color: "var(--color-muted)",
            }}
          >
            {t.loading}
          </p>
        ) : error ? (
          <p
            style={{
              width: "100%",
              padding: "48px 16px",
              textAlign: "center",
              fontSize: "18px",
              color: "var(--color-muted)",
            }}
          >
            {t.error}
          </p>
        ) : museums.length > 0 ? (
          <MuseumList museums={museums} />
        ) : (
          <p
            style={{
              width: "100%",
              padding: "48px 16px",
              textAlign: "center",
              fontSize: "18px",
              color: "var(--color-muted)",
            }}
          >
            {t.empty}
          </p>
        )}
      </section>
    </main>
  );
}

export default MuseumsPage;