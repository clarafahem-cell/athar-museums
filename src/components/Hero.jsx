
import "../styles/Hero.css";
import { useLanguage } from "../context/LanguageContext";

function Hero() {
  const { language } = useLanguage();

  const translations = {
    EN: {
      tag1: "EXPLORE",
      tag2: "DISCOVER",
      tag3: "EXPERIENCE",
      title1: "Egypt’s Most",
      title2: "Famous Museums",
      description:
        "Step into a world of history, culture and timeless beauty. Explore Egypt’s most iconic museums and discover the stories behind its greatest treasures.",
    },
    AR: {
      tag1: "استكشف",
      tag2: "اكتشف",
      tag3: "عِش التجربة",
      title1: "أشهر",
      title2: "المتاحف في مصر",
      description:
        "ادخل إلى عالم من التاريخ والثقافة والجمال الخالد. استكشف أشهر المتاحف المصرية واكتشف القصص وراء أعظم كنوزها.",
    },
    ES: {
      tag1: "EXPLORA",
      tag2: "DESCUBRE",
      tag3: "VIVE LA EXPERIENCIA",
      title1: "Los museos más",
      title2: "famosos de Egipto",
      description:
        "Adéntrate en un mundo de historia, cultura y belleza atemporal. Explora los museos más emblemáticos de Egipto y descubre las historias detrás de sus mayores tesoros.",
    },
    IT: {
      tag1: "ESPLORA",
      tag2: "SCOPRI",
      tag3: "VIVI L’ESPERIENZA",
      title1: "I musei più",
      title2: "famosi d’Egitto",
      description:
        "Entra in un mondo di storia, cultura e bellezza senza tempo. Esplora i musei più iconici dell’Egitto e scopri le storie che si celano dietro i suoi tesori più preziosi.",
    },
  };

  const t = translations[language] || translations.EN;

  return (
    <section className="hero">
      <div className="hero__content">
        <p className="hero__tags">
          <span>{t.tag1}</span> · <span>{t.tag2}</span> ·{" "}
          <span>{t.tag3}</span>
        </p>

        <h1 className="hero__title">
          {t.title1}
          <br />
          <span>{t.title2}</span>
        </h1>

        <p className="hero__text">{t.description}</p>
      </div>
    </section>
  );
}

export default Hero;
