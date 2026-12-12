import { useState, useRef, useEffect } from "react";
import { Languages, ChevronDown } from "lucide-react";
import { useLanguage } from "../context/LanguageContext";
import "../styles/LanguageSelect.css";

const TRANSLATIONS = {
  EN: { placeholder: "Select a Language" },
  AR: { placeholder: "اختر اللغة" },
  ES: { placeholder: "Selecciona un idioma" },
  IT: { placeholder: "Seleziona una lingua" },
};

// options جاية من الباك إند (availability.languages)
export default function LanguageSelect({ value, onChange, options = [] }) {
  const { language } = useLanguage();
  const t = TRANSLATIONS[language] || TRANSLATIONS.EN;

  const [open, setOpen] = useState(false);
  const wrapRef = useRef(null);

  useEffect(() => {
    const onDown = (e) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target)) {
        setOpen(false);
      }
    };

    const onKey = (e) => {
      if (e.key === "Escape") setOpen(false);
    };

    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);

    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, []);

  // بيقبل اللغة سواء كانت نص أو object
  const items = options.map((item) =>
    typeof item === "string"
      ? { code: item, label: item }
      : {
          code: item.code || item.id,
          label:
            (language === "AR" && item.nameAr) || item.name || item.label,
        }
  );

  const selected = items.find((item) => item.code === value);

  const pick = (code) => {
    onChange(code);
    setOpen(false);
  };

  return (
    <div className="lang-select" ref={wrapRef}>
      <button
        type="button"
        className={`lang-select__field ${value ? "has-value" : ""}`}
        aria-expanded={open}
        disabled={items.length === 0}
        onClick={() => setOpen((o) => !o)}
      >
        <Languages className="lang-select__icon" strokeWidth={1.8} />

        <span className="lang-select__text">
          {selected ? selected.label : t.placeholder}
        </span>

        <ChevronDown
          className={`lang-select__chevron ${open ? "is-open" : ""}`}
          strokeWidth={2}
        />
      </button>

      {open && (
        <ul className="lang-select__list" role="listbox">
          {items.map((item) => (
            <li
              key={item.code}
              role="option"
              aria-selected={value === item.code}
            >
              <button
                type="button"
                className={`lang-select__option ${
                  value === item.code ? "is-selected" : ""
                }`}
                onClick={() => pick(item.code)}
              >
                {item.label}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}