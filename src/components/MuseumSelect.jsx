import { useState, useRef, useEffect } from "react";
import { Landmark, ChevronDown } from "lucide-react";
import { useLanguage } from "../context/LanguageContext";
import "../styles/LanguageSelect.css";

const TRANSLATIONS = {
  EN: {
    loading: "Loading museums...",
    error: "Could not load museums",
    placeholder: "Select a Museum",
  },
  AR: {
    loading: "جاري تحميل المتاحف...",
    error: "تعذر تحميل المتاحف",
    placeholder: "اختر متحفًا",
  },
  ES: {
    loading: "Cargando museos...",
    error: "No se pudieron cargar los museos",
    placeholder: "Selecciona un museo",
  },
  IT: {
    loading: "Caricamento dei musei...",
    error: "Impossibile caricare i musei",
    placeholder: "Seleziona un museo",
  },
};

export default function MuseumSelect({
  value,
  onChange,
  museums = [],
  loading = false,
  error = false,
  locked = false,
}) {
  const { language } = useLanguage();

  const t = TRANSLATIONS[language] || TRANSLATIONS.EN;

  const [open, setOpen] = useState(false);
  const wrapRef = useRef(null);

  useEffect(() => {
    const onDown = (event) => {
      if (
        wrapRef.current &&
        !wrapRef.current.contains(event.target)
      ) {
        setOpen(false);
      }
    };

    const onKey = (event) => {
      if (event.key === "Escape") {
        setOpen(false);
      }
    };

    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);

    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, []);

  const pick = (museum) => {
    onChange(museum);
    setOpen(false);
  };

  const selectedMuseum = museums.find(
    (museum) =>
      Number(museum.id) === Number(value?.id) ||
      museum.name === value
  );

  const displayValue =
    selectedMuseum?.name ||
    (typeof value === "string" ? value : "");

  const placeholder = loading
    ? t.loading
    : error
      ? t.error
      : t.placeholder;

  return (
    <div className="lang-select" ref={wrapRef}>
      <button
        type="button"
        className={`lang-select__field ${
          displayValue ? "has-value" : ""
        }`}
        aria-expanded={locked ? false : open}
        aria-haspopup="listbox"
        disabled={
          loading ||
          error ||
          museums.length === 0 ||
          locked
        }
        onClick={() => setOpen((current) => !current)}
      >
        <Landmark
          className="lang-select__icon"
          strokeWidth={1.8}
        />

        <span className="lang-select__text">
          {displayValue || placeholder}
        </span>

        <ChevronDown
          className={`lang-select__chevron ${
            open ? "is-open" : ""
          }`}
          strokeWidth={2}
        />
      </button>

      {!locked && open && (
        <ul className="lang-select__list" role="listbox">
          {museums.map((museum) => (
            <li
              key={museum.id}
              role="option"
              aria-selected={
                Number(selectedMuseum?.id) === Number(museum.id)
              }
            >
              <button
                type="button"
                className={`lang-select__option ${
                  Number(selectedMuseum?.id) === Number(museum.id)
                    ? "is-selected"
                    : ""
                }`}
                onClick={() => pick(museum)}
              >
                {museum.name}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}