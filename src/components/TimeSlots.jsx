
import { TICKET_TYPES, formatTimeRange } from "../data/bookingData";
import { useLanguage } from "../context/LanguageContext";
import "../styles/TimeSlots.css";

const toDisplayTime = (time) => {
  if (!time) return "";

  const [hours, minutes] = time.split(":").map(Number);
  const period = hours >= 12 ? "PM" : "AM";
  const displayHour = hours % 12 || 12;

  return `${String(displayHour).padStart(2, "0")}:${String(minutes).padStart(2, "0")} ${period}`;
};

export default function TimeSlots({
  value,
  onChange,
  typeId = "museum",
  slots = [],
  loading = false,
  error = "",
}) {
  const { language } = useLanguage();
  const isArabic = language === "AR";

  const type = TICKET_TYPES.find((t) => t.id === typeId);

  if (loading) {
    return (
      <div className="time-slots" aria-live="polite">
        {isArabic ? "جاري تحميل المواعيد..." : "Loading available times..."}
      </div>
    );
  }

  if (error) {
    return (
      <div className="time-slots" role="alert">
        {error}
      </div>
    );
  }

  if (!slots.length) {
    return (
      <div className="time-slots">
        {isArabic
          ? "اختاري المتحف والتاريخ لعرض المواعيد المتاحة"
          : "Select a museum and date to view available times"}
      </div>
    );
  }

  return (
    <div
      className="time-slots"
      role="radiogroup"
      aria-label={isArabic ? "اختر الوقت" : "Select time"}
    >
      {slots.map((slot) => {
        const selected = value === slot.time;
        const isFivePm = slot.time === "17:00";

        const unavailable = slot.available === false;

        return (
          <button
            key={slot.time}
            type="button"
            role="radio"
            aria-checked={selected}
            disabled={unavailable}
            className={`time-slots__btn ${
              selected ? "is-selected" : ""
            } ${isFivePm ? "time-slots__btn--wide" : ""} ${
              typeId === "robot" ? "time-slots__btn--robot" : ""
            }`}
            onClick={() => onChange(slot.time)}
          >
            <span>
  {typeId === "robot"
    ? slot.rangeLabel ||
      formatTimeRange(
        toDisplayTime(slot.time),
        2
      )
    : toDisplayTime(slot.time)}
</span>

            {isFivePm && (
              <span className="time-slots__days">
                Wed & Sat
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}
