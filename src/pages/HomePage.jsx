
import {
  ArrowRight,
  Play,
  Bot,
  Ticket,
  Globe,
  Heart,
  MapPin,
} from "lucide-react";

import Navbar from "../components/Navbar";
import HowItWorks from "../components/HowItWorks";
import { useLanguage } from "../context/LanguageContext";
import "../styles/HomePage.css";
import heroBg from "../assets/images/home-bg.png";
import museums from "../data/museums";

const BASE = import.meta.env.BASE_URL;

const translations = {
  EN: {
    eyebrow: "EXPLORE · LEARN · EXPERIENCE",
    discover: "Discover",
    heroTitle: "Egypt’s Timeless Treasures",
    heroDescription:
      "Meet ATHAR, your intelligent robot guide. Explore Egypt’s greatest museums, book your tickets, and enjoy a smart, multilingual tour.",
    meetAthar: "Meet ATHAR",
    virtualTour: "Take a Virtual Tour",
    whyVisit: "Why Visit with",
    smarterExperience: "A smarter way to experience Egypt’s heritage.",
    features: [
      {
        title: "Robot Guided Tour",
        text: "ATHAR walks with you, explains every artifact, and answers your questions in real time.",
      },
      {
        title: "Easy Ticket Booking",
        text: "Choose your date, time and ticket type in a few taps. Pay once, enter fast.",
      },
      {
        title: "Multiple Languages",
        text: "Enjoy the tour in Arabic, English and more, with prices for Egyptians and visitors.",
      },
    ],
    featured: "Featured",
    museums: "Museums",
    museumsSubtitle: "Start with Egypt’s most visited places.",
    viewDetails: "View Details",
    viewAll: "View All Museums",
    save: "Save",
  },

  AR: {
    eyebrow: "اكتشف · تعلّم · استمتع",
    discover: "اكتشف",
    heroTitle: "كنوز مصر الخالدة",
    heroDescription:
      "تعرّف على أثر، مرشدك الروبوت الذكي. استكشف أشهر متاحف مصر، واحجز تذاكرك، واستمتع بجولة ذكية متعددة اللغات.",
    meetAthar: "تعرّف على أثر",
    virtualTour: "جولة افتراضية",
    whyVisit: "لماذا تزور مع",
    smarterExperience: "طريقة أذكى لاكتشاف التراث المصري.",
    features: [
      {
        title: "جولة بإرشاد الروبوت",
        text: "يرافقك أثر ويشرح لك كل قطعة أثرية ويجيب عن أسئلتك في الوقت الفعلي.",
      },
      {
        title: "حجز التذاكر بسهولة",
        text: "اختر التاريخ والوقت ونوع التذكرة بخطوات بسيطة. احجز وادخل بسهولة.",
      },
      {
        title: "لغات متعددة",
        text: "استمتع بالجولة بالعربية والإنجليزية ولغات أخرى، مع أسعار للمصريين والزوار.",
      },
    ],
    featured: "متاحف",
    museums: "مميزة",
    museumsSubtitle: "ابدأ بزيارة أشهر المتاحف في مصر.",
    viewDetails: "عرض التفاصيل",
    viewAll: "عرض كل المتاحف",
    save: "حفظ",
  },
};

const featuredMuseums = [
  museums.find((museum) => museum.id === 2),
  museums.find((museum) => museum.id === 1),
  museums.find((museum) => museum.id === 3),
].filter(Boolean);

export default function HomePage() {
  const { language } = useLanguage();
  const isArabic = language === "AR";
  const content = translations[isArabic ? "AR" : "EN"];

  return (
    <div className="home-page" dir={isArabic ? "rtl" : "ltr"}>
      <Navbar />

      <main className="home-hero">
        <div
          className="home-hero-image"
          style={{ backgroundImage: `url("${heroBg}")` }}
        />

        <div className="home-hero-content">
          <p className="home-eyebrow">{content.eyebrow}</p>

          <h1>
            <span className="home-title-main">{content.discover}</span>
            <span className="home-title-highlight">
              {content.heroTitle}
            </span>
          </h1>

          <p className="home-description">
            {content.heroDescription}
          </p>

          <div className="home-actions">
            <button
              className="home-primary-button"
              type="button"
              disabled
            >
              {content.meetAthar}
              <ArrowRight size={19} />
            </button>

            <button
              className="home-secondary-button"
              type="button"
              disabled
            >
              <Play size={13} fill="currentColor" />
              {content.virtualTour}
            </button>
          </div>
        </div>
      </main>

      <section className="home-features">
        <h2 className="home-heading">
          {content.whyVisit} <span>ATHAR</span>
        </h2>

        <p className="home-subheading">
          {content.smarterExperience}
        </p>

        <div className="home-cards">
          {[
            Bot,
            Ticket,
            Globe,
          ].map((Icon, index) => (
            <article
              key={content.features[index].title}
              className="home-card home-card--feature"
            >
              <div className="home-card__icon">
                <Icon size={24} />
              </div>

              <h3>{content.features[index].title}</h3>
              <p>{content.features[index].text}</p>
            </article>
          ))}
        </div>

        <h2 className="home-heading home-heading--second">
          {content.featured} <span>{content.museums}</span>
        </h2>

        <p className="home-subheading">
          {content.museumsSubtitle}
        </p>

        <div className="home-cards">
          {featuredMuseums.map((museum) => (
            <article
              key={museum.id}
              className="home-card home-card--museum"
            >
              <div
                className="home-card__image"
                style={{
                  backgroundImage: `url("${museum.image}")`,
                }}
              >
                <span className="home-card__tag">
                  <MapPin size={10} fill="currentColor" />
                  {isArabic ? museum.cityAr : museum.city}
                </span>

                <button
                  type="button"
                  className="home-card__heart"
                  aria-label={content.save}
                >
                  <Heart size={22} />
                </button>
              </div>

              <h3>
                {isArabic ? museum.nameAr : museum.name}
              </h3>

              <p>
                {isArabic
                  ? museum.descriptionAr
                  : museum.description}
              </p>

              {museum.id === 1 ? (
                <a
                  href={`${BASE}?page=museum-details`}
                  className="home-card__link"
                >
                  {content.viewDetails}
                  <ArrowRight size={14} />
                </a>
              ) : (
                <span
                  className="home-card__link"
                  style={{
                    cursor: "not-allowed",
                    opacity: 0.5,
                    pointerEvents: "none",
                  }}
                  aria-disabled="true"
                >
                  {content.viewDetails}
                  <ArrowRight size={14} />
                </span>
              )}
            </article>
          ))}
        </div>

        <a
          href={`${BASE}?page=museums`}
          className="home-viewall"
        >
          {content.viewAll}
          <ArrowRight size={18} />
        </a>
      </section>

      <HowItWorks />
    </div>
  );
}
