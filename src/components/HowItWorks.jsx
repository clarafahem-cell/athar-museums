import { ArrowRight } from "lucide-react";
import { useLanguage } from "../context/LanguageContext";
import "../styles/HowItWorks.css";

const BASE = import.meta.env.BASE_URL;

const content = {
  EN: {
    title: ["How It", "Works"],
    subtitle: "Three simple steps to your visit.",
    steps: [
      { title: "Choose a Museum", text: "Browse Egypt’s most famous museums." },
      { title: "Book Your Ticket", text: "Pick the date, time and tour type." },
      { title: "Meet ATHAR", text: "Start your guided journey on site." },
    ],
    ctaTitle: "Ready to Start Your Journey?",
    ctaText: "Reserve your spot and let ATHAR guide you through history.",
    ctaButton: "Book Your Ticket",
    stats: [
      { value: "6+", label: "Iconic Museums" },
      { value: "3", label: "Tour Types" },
      { value: "Multi", label: "Languages" },
      { value: "24/7", label: "Online Booking" },
    ],
  },
  AR: {
    title: ["طريقة", "العمل"],
    subtitle: "ثلاث خطوات بسيطة لزيارتك.",
    steps: [
      { title: "اختر متحفًا", text: "تصفح أشهر متاحف مصر." },
      { title: "احجز تذكرتك", text: "اختر التاريخ والوقت ونوع الجولة." },
      { title: "قابل أثر", text: "ابدأ رحلتك الإرشادية في الموقع." },
    ],
    ctaTitle: "هل أنت مستعد لبدء رحلتك؟",
    ctaText: "احجز مكانك ودع أثر يرشدك عبر التاريخ.",
    ctaButton: "احجز تذكرتك",
    stats: [
      { value: "6+", label: "متاحف شهيرة" },
      { value: "3", label: "أنواع الجولات" },
      { value: "متعدد", label: "اللغات" },
      { value: "24/7", label: "حجز أونلاين" },
    ],
  },
};

function HowItWorks() {
  const { language } = useLanguage();
  const isArabic = language === "AR";
  const c = content[isArabic ? "AR" : "EN"];

  return (
    <section className="hiw" dir={isArabic ? "rtl" : "ltr"}>
      <header className="hiw__head">
        <h2 className="hiw__title">
          {c.title[0]} <span>{c.title[1]}</span>
        </h2>
        <p className="hiw__subtitle">{c.subtitle}</p>
      </header>

      <ol className="hiw__steps">
        {c.steps.map((s, i) => (
          <li className="hiw__step" key={s.title}>
            <span className="hiw__num">{i + 1}</span>
            <h3>{s.title}</h3>
            <p>{s.text}</p>
          </li>
        ))}
      </ol>

      <div className="hiw__cta">
        <h2>{c.ctaTitle}</h2>
        <p>{c.ctaText}</p>
        <a href={`${BASE}?page=booking`} className="hiw__cta-btn">
          {c.ctaButton}
          <ArrowRight size={18} className="hiw__arrow" />
        </a>
      </div>

      <dl className="hiw__stats">
        {c.stats.map((s) => (
          <div className="hiw__stat" key={s.label}>
            <dt>{s.value}</dt>
            <dd>{s.label}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

export default HowItWorks;