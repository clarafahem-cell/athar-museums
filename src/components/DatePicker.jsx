import { useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useLanguage } from "../context/LanguageContext";
import "../styles/DatePicker.css";

const WEEKDAYS = {
  EN: ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"],
  AR: ["ح", "ن", "ث", "ر", "خ", "ج", "س"],
};

const MONTHS = {
  EN: [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December",
  ],
  AR: [
    "يناير", "فبراير", "مارس", "أبريل", "مايو", "يونيو",
    "يوليو", "أغسطس", "سبتمبر", "أكتوبر", "نوفمبر", "ديسمبر",
  ],
};

const startOfDay = (d) =>
  new Date(d.getFullYear(), d.getMonth(), d.getDate());

const sameDay = (a, b) =>
  !!a &&
  !!b &&
  a.getFullYear() === b.getFullYear() &&
  a.getMonth() === b.getMonth() &&
  a.getDate() === b.getDate();

export default function DatePicker({ value, onChange }) {
  const { language } = useLanguage();
  const isArabic = language === "AR";

  const today = startOfDay(new Date());
  const base = value || today;

  // لو النهارده آخر يوم في الشهر، مفيش أيام متاحة فيه، فنبدأ من الشهر الجاي
  const [view, setView] = useState(() => {
    const lastDay = new Date(base.getFullYear(), base.getMonth() + 1, 0);
    const monthOffset = !value && base >= lastDay ? 1 : 0;
    return new Date(base.getFullYear(), base.getMonth() + monthOffset, 1);
  });

  const year = view.getFullYear();
  const month = view.getMonth();

  const firstWeekday = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const totalCells = 42; // 6 أسابيع دايمًا عشان الارتفاع يفضل ثابت

  // أيام الشهر اللي قبل واللي بعد بتظهر باهتة وغير قابلة للاختيار
  const cells = Array.from({ length: totalCells }, (_, i) => {
    const date = new Date(year, month, i - firstWeekday + 1);
    return { date, outside: date.getMonth() !== month };
  });

  const canGoPrev =
    year > today.getFullYear() ||
    (year === today.getFullYear() && month > today.getMonth());

  const goMonth = (step) => setView(new Date(year, month + step, 1));

  return (
    <div className="date-picker">
      <div className="date-picker__popup">
        <div className="date-picker__header">
          <button
            type="button"
            className="date-picker__nav"
            aria-label={isArabic ? "الشهر السابق" : "Previous month"}
            disabled={!canGoPrev}
            onClick={() => goMonth(-1)}
          >
            {isArabic ? <ChevronRight /> : <ChevronLeft />}
          </button>

          <span className="date-picker__title">
            {MONTHS[language][month]} {year}
          </span>

          <button
            type="button"
            className="date-picker__nav"
            aria-label={isArabic ? "الشهر التالي" : "Next month"}
            onClick={() => goMonth(1)}
          >
            {isArabic ? <ChevronLeft /> : <ChevronRight />}
          </button>
        </div>

        <div className="date-picker__weekdays">
          {WEEKDAYS[language].map((d) => (
            <span key={d}>{d}</span>
          ))}
        </div>

        <div className="date-picker__days">
          {cells.map(({ date, outside }) => (
            <button
              key={date.toISOString()}
              type="button"
              className={`date-picker__day ${
                outside ? "is-outside" : ""
              } ${!outside && sameDay(date, value) ? "is-selected" : ""}`}
              disabled={outside || date <= today}
              onClick={() => onChange(date)}
            >
              {date.getDate()}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}