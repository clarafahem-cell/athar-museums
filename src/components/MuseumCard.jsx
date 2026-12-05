
import "../styles/MuseumCard.css";
import { useLanguage } from "../context/LanguageContext";

const BASE = import.meta.env.BASE_URL;

function MuseumCard({ museum }) {
  const { language } = useLanguage();
  const isArabic = language === "AR";

  // صفحة التفاصيل متاحة حاليًا للمتحف المصري الكبير فقط
  const hasDetailsPage = Number(museum.id) === 1;

  const detailsHref = hasDetailsPage
    ? `${BASE}?page=museum-details&id=${museum.id}`
    : null;

  const museumImage = museum.image || museum.images?.[0] || "";

  return (
    <article className="museum-card">
      <div className="museum-card__image">
        {museumImage ? (
          <img
            src={museumImage}
            alt={museum.name || ""}
            className="museum-card__photo"
          />
        ) : (
          <div className="museum-card__photo museum-card__photo--empty" />
        )}

        <span className="museum-card__city">
          {museum.city || ""}
        </span>

        <button
          type="button"
          className="museum-card__heart"
          aria-label={isArabic ? "أضف إلى المفضلة" : "Add to favorites"}
        >
          ♡
        </button>
      </div>

      <h3 className="museum-card__title">
        {museum.name || ""}
      </h3>

      <p className="museum-card__desc">
        {museum.description || museum.category || ""}
      </p>

      {hasDetailsPage ? (
        <a href={detailsHref} className="museum-card__link">
          {isArabic ? "عرض التفاصيل ←" : "View Details →"}
        </a>
      ) : (
        <span
          className="museum-card__link"
          aria-disabled="true"
        >
          {isArabic ? "التفاصيل قريبًا" : "Details coming soon"}
        </span>
      )}
    </article>
  );
}

export default MuseumCard;
