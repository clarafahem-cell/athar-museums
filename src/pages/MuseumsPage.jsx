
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
            {isArabic ? "جاري تحميل المتاحف..." : "Loading museums..."}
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
            {isArabic
              ? "حدث خطأ أثناء تحميل المتاحف. حاول مرة أخرى."
              : "Failed to load museums. Please try again."}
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
            {isArabic
              ? `لم يتم العثور على متاحف تطابق "${query}"`
              : `No museums found for "${query}"`}
          </p>
        )}
      </section>
    </main>
  );
}

export default MuseumsPage;
