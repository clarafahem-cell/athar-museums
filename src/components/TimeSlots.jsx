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

const TRANSLATIONS = {
  EN: {
    loading: "Loading available times...",
    selectMuseumDate: "Select a museum and date to view available times",
    selectTime: "Select time",
    days: "Wed & Sat",
  },
  AR: {
    loading: "جاري تحميل المواعيد...",
    selectMuseumDate: "اختاري المتحف والتاريخ لعرض المواعيد المتاحة",
    selectTime: "اختر الوقت",
    days: "الأربعاء والسبت",
  },
  ES: {
    loading: "Cargando horarios disponibles...",
    selectMuseumDate: "Selecciona un museo y una fecha para ver los horarios disponibles",
    selectTime: "Seleccionar hora",
    days: "Mié. y sáb.",
  },
  IT: {
    loading: "Caricamento degli orari disponibili...",
    selectMuseumDate: "Seleziona un museo e una data per vedere gli orari disponibili",
    selectTime: "Seleziona l'orario",
    days: "Mer. e sab.",
  },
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

  const t = TRANSLATIONS[language] || TRANSLATIONS.EN;

  const type = TICKET_TYPES.find((t) => t.id === typeId);

  if (loading) {
    return (
      <div className="time-slots" aria-live="polite">
        {t.loading}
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
        {t.selectMuseumDate}
      </div>
    );
  }

  return (
    <div
      className="time-slots"
      role="radiogroup"
      aria-label={t.selectTime}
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
                {t.days}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}