
import { TICKET_TYPES, formatTimeRange } from "../data/bookingData";
import { useLanguage } from "../context/LanguageContext";
import "../styles/TimeSlots.css";

const toDisplayTime = (time) => {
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

  if (!slots.length) {
    return (
      <div className="time-slots">
        {isArabic
          ? "اختاري المتحف لعرض المواعيد"
          : "Select a museum to view times"}
      </div>
    );
  }

  return (
    <div
      className="time-slots"
      role="radiogroup"
      aria-label={isArabic ? "اختر الوقت" : "Select time"}
      aria-busy={loading}
    >
      {slots.map((slot) => {
        const selected = value === slot.time;
        const isFivePm = slot.time === "17:00";

        const unavailable =
          slot.available === false ||
          (typeId === "robot" &&
            slot.remaining !== undefined &&
            Number(slot.remaining) <= 0);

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
              {formatTimeRange(
                toDisplayTime(slot.time),
                type?.durationHours
              )}
            </span>

            {isFivePm && (
              <span className="time-slots__days">
                Wed & Sat
              </span>
            )}
          </button>
        );
      })}

      {error && (
        <div className="time-slots__status" role="alert">
          {error}
        </div>
      )}
    </div>
  );
}
