import { createContext, useContext, useState, useEffect } from "react";

const LanguageContext = createContext();

const translations = {
  EN: {
    home: "Home",
    museums: "Museums",
    about: "About",
    contact: "Contact",
    language: "Language",
    bookNow: "Book Now",
    backToHome: "Back to Home",
    search: "Search",
    searchMuseum: "Search for a museum...",
    openMenu: "Open menu",
    closeMenu: "Close menu",
    selectLanguage: "Select language",
    logOut: "Log Out",
  },

  AR: {
    home: "الرئيسية",
    museums: "المتاحف",
    about: "من نحن",
    contact: "تواصل معنا",
    language: "اللغة",
    bookNow: "احجز الآن",
    backToHome: "العودة للرئيسية",
    search: "بحث",
    searchMuseum: "ابحث عن متحف...",
    openMenu: "فتح القائمة",
    closeMenu: "إغلاق القائمة",
    selectLanguage: "اختر اللغة",
    logOut: "تسجيل الخروج",
  },

  ES: {
    home: "Inicio",
    museums: "Museos",
    about: "Acerca de",
    contact: "Contacto",
    language: "Idioma",
    bookNow: "Reservar ahora",
    backToHome: "Volver al inicio",
    search: "Buscar",
    searchMuseum: "Buscar un museo...",
    openMenu: "Abrir menú",
    closeMenu: "Cerrar menú",
    selectLanguage: "Seleccionar idioma",
    logOut: "Cerrar sesión",
  },

  IT: {
    home: "Home",
    museums: "Musei",
    about: "Chi siamo",
    contact: "Contatti",
    language: "Lingua",
    bookNow: "Prenota ora",
    backToHome: "Torna alla home",
    search: "Cerca",
    searchMuseum: "Cerca un museo...",
    openMenu: "Apri menu",
    closeMenu: "Chiudi menu",
    selectLanguage: "Seleziona lingua",
    logOut: "Esci",
  },
};

export function LanguageProvider({ children }) {
  const [language, setLanguageState] = useState(
    () => sessionStorage.getItem("athar-language") || "EN"
  );

  const setLanguage = (newLanguage) => {
    if (!translations[newLanguage]) return;

    setLanguageState(newLanguage);
    sessionStorage.setItem("athar-language", newLanguage);
  };

  useEffect(() => {
    const languageSettings = {
      EN: { lang: "en", dir: "ltr" },
      AR: { lang: "ar", dir: "rtl" },
      ES: { lang: "es", dir: "ltr" },
      IT: { lang: "it", dir: "ltr" },
    };

    document.documentElement.lang = languageSettings[language].lang;
    document.documentElement.dir = languageSettings[language].dir;
  }, [language]);

  const t = (key) => {
    return translations[language]?.[key] || translations.EN[key] || key;
  };

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  return useContext(LanguageContext);
}