import "../styles/MuseumList.css";
import MuseumCard from "./MuseumCard";
import { useLanguage } from "../context/LanguageContext";

function MuseumList({ museums }) {
  const { language } = useLanguage();

  const emptyMessages = {
    EN: "No museums found.",
    AR: "لا توجد متاحف.",
    ES: "No se encontraron museos.",
    IT: "Nessun museo trovato.",
  };

  if (museums.length === 0) {
    return (
      <p className="museum-list__empty">
        {emptyMessages[language] || emptyMessages.EN}
      </p>
    );
  }

  return (
    <div className="museum-list">
      {museums.map((museum) => (
        <MuseumCard key={museum.id} museum={museum} />
      ))}
    </div>
  );
}

export default MuseumList;