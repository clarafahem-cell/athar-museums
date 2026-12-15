
import { useEffect, useState } from "react";
import { ArrowLeft, ArrowRight, MapPin } from "lucide-react";
import axiosClient from "../api/axiosClient";
import { useLanguage } from "../context/LanguageContext";
import "../styles/MuseumDetailsPage.css";
import "../styles/MuseumDetailsContent.css";
import MuseumImage from "../components/MuseumImage";

const BASE = import.meta.env.BASE_URL;

function getMuseumId() {
  const params = new URLSearchParams(window.location.search);
  return Number(params.get("id")) || 1;
}

// Museum content translations by backend museum ID
const museumTranslations = {
  AR: {
    1: {
      name: "المتحف المصري الكبير",
      description: "أكبر متحف أثري في العالم مخصص لحضارة واحدة، ويضم آلاف القطع الأثرية، بما في ذلك المجموعة الكاملة للملك توت عنخ آمون.",
    },
    2: {
      name: "المتحف المصري",
      description: "أقدم متحف أثري في الشرق الأوسط، ويضم أكثر من 120 ألف قطعة أثرية من الحضارة المصرية القديمة.",
    },
    3: {
      name: "المتحف القومي للحضارة المصرية",
      description: "يعرض تاريخ الحضارة المصرية عبر العصور، ويضم قاعة المومياوات الملكية.",
    },
    4: {
      name: "متحف الأقصر",
      description: "يُعد من أروع المتاحف في مصر، ويعرض قطعًا أثرية فريدة من طيبة القديمة في أجواء مميزة من الإضاءة والعرض.",
    },
    5: {
      name: "متحف التحنيط",
      description: "يقع على كورنيش النيل في الأقصر، ويخصص معروضاته لفن التحنيط المصري القديم، بما في ذلك الأدوات والتوابيت والحيوانات المحنطة والمراكب الجنائزية.",
    },
    6: {
      name: "متحف النوبة",
      description: "يحتفي بتاريخ النوبة وتراثها، ويعرض آثارًا تم إنقاذها من الغرق بعد بناء السد العالي.",
    },
    7: {
      name: "متحف الفن الإسلامي",
      description: "يضم مجموعة نادرة من الفنون الإسلامية، تشمل المخطوطات والخزف والأعمال المعدنية والخشبية.",
    },
    8: {
      name: "المتحف القبطي",
      description: "يضم أكبر مجموعة من الآثار القبطية في العالم، بما في ذلك الأيقونات والمخطوطات والمنسوجات.",
    },
    9: {
      name: "متحف الإسكندرية القومي",
      description: "يروي تاريخ الإسكندرية من العصر الفرعوني حتى العصر الحديث داخل قصر تاريخي.",
    },
    10: {
      name: "متحف الآثار اليونانية والرومانية",
      description: "تأسس عام 1892، ويُعد من أقدم متاحف مصر. تضم قاعاته ذات الطراز الكلاسيكي منحوتات وفسيفساء وكنوزًا من العصرين البطلمي والروماني في الإسكندرية.",
    },
    11: {
      name: "متحف المجوهرات الملكية",
      description: "يقع في قصر الأميرة فاطمة الزهراء، ويعرض مجوهرات وتيجان وكنوز أسرة محمد علي، وسط أسقف مزخرفة ونوافذ من الزجاج الملون.",
    },
    12: {
      name: "متحف قصر المنيل",
      description: "قصر الأمير محمد علي توفيق في جزيرة الروضة، ويجمع بين الطرز العثمانية والمغربية والفارسية، ويضم قاعة العرش ومتحفًا للصيد وحدائق واسعة على النيل.",
    },
    13: {
      name: "متحف قصر عابدين",
      description: "كان مقرًا لحكام مصر منذ عام 1874. وتعرض متاحفه الأسلحة الملكية والأدوات الفضية والهدايا المقدمة للرؤساء والوثائق التاريخية.",
    },
    14: {
      name: "متحف جاير أندرسون",
      description: "يتكون من منزلين يعودان إلى القرنين السادس عشر والسابع عشر بجوار مسجد ابن طولون، ويضمان مجموعة جاير أندرسون من المقتنيات الإسلامية والفرعونية والآسيوية.",
    },
    15: {
      name: "متحف إيمحتب",
      description: "يقع عند مدخل سقارة، ويكرّم إيمحتب مهندس الهرم المدرج، ويعرض مكتشفات من الجبانة تشمل التماثيل والتوابيت وأقدم مومياء معروفة لأحد الملوك.",
    },
    16: {
      name: "متحف التمساح",
      description: "يقع بجوار معبد كوم أمبو، ويعرض تماسيح محنطة عُثر عليها في المنطقة وترتبط بعبادة الإله سوبك، إله التمساح.",
    },
    17: {
      name: "قصر البارون إمبان",
      description: "قصر مستوحى من المعابد الهندوسية، بناه البارون البلجيكي إدوارد إمبان عام 1911، مؤسس مصر الجديدة. وبعد ترميمه عام 2020 أصبح يروي تاريخ المنطقة.",
    },
    18: {
      name: "متحف الغردقة",
      description: "أول متحف للآثار على ساحل البحر الأحمر، ويعرض نحو ألفي قطعة أثرية توضح مظاهر الجمال والرفاهية والحياة اليومية للمصريين عبر العصور.",
    },
    19: {
      name: "متحف محمد محمود خليل",
      description: "قصر على النيل يضم واحدة من أرقى مجموعات الفن الأوروبي في الشرق الأوسط، بأعمال لفنانين مثل فان جوخ ومونيه ورينوار وجوجان ورودان.",
    },
    20: {
      name: "متحف الآثار بمكتبة الإسكندرية",
      description: "يقع داخل مكتبة الإسكندرية الجديدة، ويعرض نحو 1300 قطعة أثرية من العصر الفرعوني حتى العصر الإسلامي، منها مكتشفات انتُشلت من البحر بالقرب من موقع فنار الإسكندرية القديم.",
    },
  },

  ES: {
    1: {
      name: "Gran Museo Egipcio",
      description: "El museo arqueológico más grande del mundo dedicado a una sola civilización. Alberga miles de piezas, incluida la colección completa de Tutankamón.",
    },
    2: {
      name: "Museo Egipcio",
      description: "El museo arqueológico más antiguo de Oriente Medio, con más de 120.000 objetos del antiguo Egipto.",
    },
    3: {
      name: "Museo Nacional de la Civilización Egipcia",
      description: "Presenta la historia de la civilización egipcia a través de los siglos y alberga la Sala de las Momias Reales.",
    },
    4: {
      name: "Museo de Luxor",
      description: "Uno de los museos más destacados de Egipto, con piezas únicas de la antigua Tebas y una cuidada iluminación y presentación.",
    },
    5: {
      name: "Museo de la Momificación",
      description: "Situado en la cornisa del Nilo en Luxor, está dedicado al arte de la momificación egipcia: herramientas, ataúdes, animales momificados y barcos funerarios.",
    },
    6: {
      name: "Museo Nubio",
      description: "Celebra la historia y el patrimonio de Nubia y presenta objetos rescatados de las inundaciones provocadas tras la construcción de la Gran Presa.",
    },
    7: {
      name: "Museo de Arte Islámico",
      description: "Alberga una colección excepcional de arte islámico, incluidos manuscritos, cerámicas y trabajos en metal y madera.",
    },
    8: {
      name: "Museo Copto",
      description: "Conserva la mayor colección de artefactos coptos del mundo, incluidos iconos, manuscritos y tejidos.",
    },
    9: {
      name: "Museo Nacional de Alejandría",
      description: "Cuenta la historia de Alejandría desde la época faraónica hasta la era moderna, dentro de un palacio histórico.",
    },
    10: {
      name: "Museo Grecorromano",
      description: "Fundado en 1892, es uno de los museos más antiguos de Egipto. Sus salas neoclásicas albergan esculturas, mosaicos y tesoros de las épocas ptolemaica y romana de Alejandría.",
    },
    11: {
      name: "Museo Real de Joyas",
      description: "Ubicado en el palacio de la princesa Fatma Al-Zahraa, exhibe joyas, coronas y tesoros de la dinastía de Mohamed Ali, entre techos pintados y vidrieras.",
    },
    12: {
      name: "Museo del Palacio de Manial",
      description: "El palacio del príncipe Mohamed Ali Tewfik, en la isla de Roda, combina estilos otomano, morisco y persa. Incluye una sala del trono, un museo de caza y amplios jardines junto al Nilo.",
    },
    13: {
      name: "Museo del Palacio de Abdeen",
      description: "Fue residencia de los gobernantes de Egipto desde 1874. Sus museos muestran armas reales, objetos de plata, regalos presidenciales y documentos históricos.",
    },
    14: {
      name: "Museo Gayer-Anderson",
      description: "Dos casas de los siglos XVI y XVII junto a la mezquita de Ibn Tulun, amuebladas con la colección islámica, faraónica y asiática del mayor Gayer-Anderson.",
    },
    15: {
      name: "Museo Imhotep",
      description: "En la entrada de Saqqara, rinde homenaje a Imhotep, arquitecto de la Pirámide Escalonada, y presenta hallazgos de la necrópolis, como estatuas, ataúdes y la momia real más antigua conocida.",
    },
    16: {
      name: "Museo del Cocodrilo",
      description: "Junto al templo de Kom Ombo, expone cocodrilos momificados encontrados en la zona y relacionados con el culto a Sobek, el dios cocodrilo.",
    },
    17: {
      name: "Palacio del Barón Empain",
      description: "Palacio inspirado en los templos hindúes, construido en 1911 por el barón belga Edouard Empain, fundador de Heliópolis. Restaurado en 2020, hoy cuenta la historia del distrito.",
    },
    18: {
      name: "Museo de Hurghada",
      description: "El primer museo de antigüedades de la costa del mar Rojo. Exhibe unas 2.000 piezas sobre la belleza, el lujo y la vida cotidiana de los egipcios a través de los siglos.",
    },
    19: {
      name: "Museo Mohamed Mahmoud Khalil",
      description: "Un palacio junto al Nilo que alberga una de las mejores colecciones de arte europeo de Oriente Medio, con obras de Van Gogh, Monet, Renoir, Gauguin y Rodin.",
    },
    20: {
      name: "Museo de Antigüedades de la Biblioteca de Alejandría",
      description: "Dentro de la nueva Biblioteca de Alejandría, muestra unas 1.300 piezas desde la época faraónica hasta la islámica, incluidos hallazgos recuperados del mar cerca del antiguo Faro.",
    },
  },

  IT: {
    1: {
      name: "Grande Museo Egizio",
      description: "Il più grande museo archeologico al mondo dedicato a una sola civiltà. Ospita migliaia di reperti, inclusa l'intera collezione di Tutankhamon.",
    },
    2: {
      name: "Museo Egizio",
      description: "Il museo archeologico più antico del Medio Oriente, con oltre 120.000 reperti dell'antico Egitto.",
    },
    3: {
      name: "Museo Nazionale della Civiltà Egizia",
      description: "Racconta la storia della civiltà egizia attraverso i secoli e ospita la Sala delle Mummie Reali.",
    },
    4: {
      name: "Museo di Luxor",
      description: "Uno dei musei più prestigiosi d'Egitto, espone reperti unici dell'antica Tebe con un'elegante illuminazione e presentazione.",
    },
    5: {
      name: "Museo della Mummificazione",
      description: "Situato sulla corniche del Nilo a Luxor, è dedicato all'antica arte egizia della mummificazione: strumenti, sarcofagi, animali mummificati e imbarcazioni funerarie.",
    },
    6: {
      name: "Museo Nubiano",
      description: "Celebra la storia e il patrimonio della Nubia ed espone reperti salvati dalle inondazioni dopo la costruzione della Grande Diga.",
    },
    7: {
      name: "Museo d'Arte Islamica",
      description: "Ospita una rara collezione di arte islamica, tra cui manoscritti, ceramiche e manufatti in metallo e legno.",
    },
    8: {
      name: "Museo Copto",
      description: "Custodisce la più grande collezione al mondo di reperti copti, tra cui icone, manoscritti e tessuti.",
    },
    9: {
      name: "Museo Nazionale di Alessandria",
      description: "Racconta la storia di Alessandria dall'epoca faraonica ai tempi moderni, all'interno di un palazzo storico.",
    },
    10: {
      name: "Museo Greco-Romano",
      description: "Fondato nel 1892, è uno dei musei più antichi d'Egitto. Le sue sale neoclassiche ospitano sculture, mosaici e tesori delle epoche tolemaica e romana di Alessandria.",
    },
    11: {
      name: "Museo dei Gioielli Reali",
      description: "Ospitato nel palazzo della principessa Fatma Al-Zahraa, espone gioielli, corone e tesori della dinastia di Mohamed Ali, tra soffitti dipinti e vetrate colorate.",
    },
    12: {
      name: "Museo del Palazzo di Manial",
      description: "Il palazzo del principe Mohamed Ali Tewfik sull'isola di Roda unisce stili ottomano, moresco e persiano, con una sala del trono, un museo della caccia e ampi giardini sul Nilo.",
    },
    13: {
      name: "Museo del Palazzo di Abdeen",
      description: "Fu la residenza dei governanti egiziani dal 1874. I suoi musei espongono armi reali, argenteria, doni ai presidenti e documenti storici.",
    },
    14: {
      name: "Museo Gayer-Anderson",
      description: "Due abitazioni del XVI e XVII secolo accanto alla moschea di Ibn Tulun, arredate con la collezione islamica, faraonica e asiatica del maggiore Gayer-Anderson.",
    },
    15: {
      name: "Museo Imhotep",
      description: "All'ingresso di Saqqara, rende omaggio a Imhotep, architetto della Piramide a gradoni, ed espone reperti della necropoli, tra cui statue, sarcofagi e la più antica mummia di un re conosciuta.",
    },
    16: {
      name: "Museo del Coccodrillo",
      description: "Accanto al tempio di Kom Ombo, espone coccodrilli mummificati rinvenuti nella zona e legati al culto di Sobek, il dio coccodrillo.",
    },
    17: {
      name: "Palazzo del Barone Empain",
      description: "Un palazzo ispirato ai templi induisti, costruito nel 1911 dal barone belga Edouard Empain, fondatore di Heliopolis. Restaurato nel 2020, oggi racconta la storia del quartiere.",
    },
    18: {
      name: "Museo di Hurghada",
      description: "Il primo museo archeologico sulla costa del Mar Rosso, espone circa 2.000 reperti che raccontano la bellezza, il lusso e la vita quotidiana degli egiziani attraverso i secoli.",
    },
    19: {
      name: "Museo Mohamed Mahmoud Khalil",
      description: "Un palazzo sul Nilo che ospita una delle più importanti collezioni d'arte europea del Medio Oriente, con opere di Van Gogh, Monet, Renoir, Gauguin e Rodin.",
    },
    20: {
      name: "Museo delle Antichità della Biblioteca di Alessandria",
      description: "All'interno della nuova Biblioteca di Alessandria, espone circa 1.300 reperti dall'epoca faraonica a quella islamica, inclusi reperti recuperati dal mare vicino all'antico Faro.",
    },
  },
};

const translations = {
  EN: {
    back: "Back to Museums",
    loading: "Loading museum details...",
    error: "Failed to load museum details. Please try again.",
    notFound: "Museum not found.",
    unavailable: "Not available",
    openingHours: "Opening Hours",
    startingPrice: "Starting Price",
    location: "Location",
    viewMap: "View on Google Maps",
    city: "City",
    about: "About the Museum",
    visitorInfo: "Visitor Info",
    book: "Book Your Visit",
    categories: {
      Pharaonic: "Pharaonic",
      History: "History",
      Heritage: "Heritage",
      Islamic: "Islamic",
      Coptic: "Coptic",
      "Greco-Roman": "Greco-Roman",
      Royal: "Royal",
      Art: "Art",
    },
    cities: {
      Giza: "Giza",
      Cairo: "Cairo",
      Luxor: "Luxor",
      Aswan: "Aswan",
      Alexandria: "Alexandria",
      "Red Sea": "Red Sea",
    },
  },

  AR: {
    back: "العودة إلى المتاحف",
    loading: "جاري تحميل تفاصيل المتحف...",
    error: "حدث خطأ أثناء تحميل بيانات المتحف. حاول مرة أخرى.",
    notFound: "المتحف غير موجود.",
    unavailable: "غير متاح",
    openingHours: "مواعيد الزيارة",
    startingPrice: "يبدأ سعر التذكرة من",
    location: "الموقع",
    viewMap: "عرض على خرائط جوجل",
    city: "المدينة",
    about: "عن المتحف",
    visitorInfo: "معلومات الزيارة",
    book: "احجز زيارتك",
    categories: {
      Pharaonic: "آثار مصر القديمة",
      History: "تاريخ",
      Heritage: "تراث",
      Islamic: "إسلامي",
      Coptic: "قبطي",
      "Greco-Roman": "يوناني روماني",
      Royal: "ملكي",
      Art: "فن",
    },
    cities: {
      Giza: "الجيزة",
      Cairo: "القاهرة",
      Luxor: "الأقصر",
      Aswan: "أسوان",
      Alexandria: "الإسكندرية",
      "Red Sea": "البحر الأحمر",
    },
  },

  ES: {
    back: "Volver a los museos",
    loading: "Cargando los detalles del museo...",
    error: "No se pudieron cargar los datos del museo. Inténtalo de nuevo.",
    notFound: "Museo no encontrado.",
    unavailable: "No disponible",
    openingHours: "Horario de visita",
    startingPrice: "Precio desde",
    location: "Ubicación",
    viewMap: "Ver en Google Maps",
    city: "Ciudad",
    about: "Sobre el museo",
    visitorInfo: "Información para visitantes",
    book: "Reserva tu visita",
    categories: {
      Pharaonic: "Faraónico",
      History: "Historia",
      Heritage: "Patrimonio",
      Islamic: "Islámico",
      Coptic: "Copto",
      "Greco-Roman": "Grecorromano",
      Royal: "Real",
      Art: "Arte",
    },
    cities: {
      Giza: "Guiza",
      Cairo: "El Cairo",
      Luxor: "Luxor",
      Aswan: "Asuán",
      Alexandria: "Alejandría",
      "Red Sea": "Mar Rojo",
    },
  },

  IT: {
    back: "Torna ai musei",
    loading: "Caricamento dei dettagli del museo...",
    error: "Impossibile caricare i dati del museo. Riprova.",
    notFound: "Museo non trovato.",
    unavailable: "Non disponibile",
    openingHours: "Orari di apertura",
    startingPrice: "Prezzo a partire da",
    location: "Posizione",
    viewMap: "Visualizza su Google Maps",
    city: "Città",
    about: "Informazioni sul museo",
    visitorInfo: "Informazioni per i visitatori",
    book: "Prenota la tua visita",
    categories: {
      Pharaonic: "Faraonico",
      History: "Storia",
      Heritage: "Patrimonio",
      Islamic: "Islamico",
      Coptic: "Copto",
      "Greco-Roman": "Greco-romano",
      Royal: "Reale",
      Art: "Arte",
    },
    cities: {
      Giza: "Giza",
      Cairo: "Il Cairo",
      Luxor: "Luxor",
      Aswan: "Assuan",
      Alexandria: "Alessandria",
      "Red Sea": "Mar Rosso",
    },
  },
};

function splitTitle(name = "") {
  const words = name.trim().split(/\s+/).filter(Boolean);

  if (words.length <= 1) {
    return { first: "", last: words[0] || "" };
  }

  const last = words.pop();
  return { first: words.join(" "), last };
}

function MuseumDetailsPage() {
  const { language } = useLanguage();

  const currentLanguage = String(language || "EN").toUpperCase();
  const isArabic = currentLanguage === "AR";

  const t = translations[currentLanguage] || translations.EN;
  const museumId = getMuseumId();

  const [museum, setMuseum] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  const BackIcon = isArabic ? ArrowRight : ArrowLeft;

  useEffect(() => {
    const controller = new AbortController();

    const fetchMuseumDetails = async () => {
      try {
        setLoading(true);
        setError(false);
        setMuseum(null);

        const response = await axiosClient.get(
          `/api/museums/${museumId}`,
          { signal: controller.signal }
        );

        const data = response.data;
        const museumData = data?.museum || data;

        if (!museumData || !museumData.id) {
          throw new Error("Invalid museum response");
        }

        setMuseum(museumData);
      } catch (err) {
        if (
          err.name !== "CanceledError" &&
          err.name !== "AbortError"
        ) {
          setMuseum(null);
          setError(true);
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    fetchMuseumDetails();

    return () => controller.abort();
  }, [museumId]);

  const backLink = (
    <a href={`${BASE}?page=museums`} className="md-back">
      <BackIcon size={16} strokeWidth={2.2} className="md-arrow" />
      <span>{t.back}</span>
    </a>
  );

  if (loading || error || !museum) {
    return (
      <div className={`museum-details-page ${isArabic ? "rtl" : ""}`}>
        <main
          className="museum-details-content md-content"
          dir={isArabic ? "rtl" : "ltr"}
        >
          {backLink}

          <p
            style={{
              width: "100%",
              padding: "48px 16px",
              textAlign: "center",
              color: "var(--color-muted)",
            }}
          >
            {loading
              ? t.loading
              : error
                ? t.error
                : t.notFound}
          </p>
        </main>
      </div>
    );
  }

  // Get translated museum name and description
  const translatedMuseum =
    museumTranslations[currentLanguage]?.[museum.id] || {};

  const name = translatedMuseum.name || museum.name || "";

  // Translate city and category
  const city =
    t.cities?.[museum.city] || museum.city || t.unavailable;

  const type =
    t.categories?.[museum.category] ||
    museum.category ||
    museum.type ||
    "";

  const description =
    translatedMuseum.description || museum.description || "";

  // Format opening hours
  const formatHours = (value) => {
    if (!value) return t.unavailable;

    if (isArabic) {
      return value.replace(/\d/g, (digit) =>
        "٠١٢٣٤٥٦٧٨٩"[Number(digit)]
      );
    }

    return value;
  };

  const hours = formatHours(museum.openingHours);

  // Format price without changing the backend value
  const formatPrice = (value, currency) => {
    const locale =
      currentLanguage === "AR"
        ? "ar-EG"
        : currentLanguage === "ES"
          ? "es-ES"
          : currentLanguage === "IT"
            ? "it-IT"
            : "en-US";

    const formattedNumber = new Intl.NumberFormat(locale).format(value);

    let currencyLabel = currency || "";

    if (isArabic) {
      if (currency === "EGP") currencyLabel = "ج.م";
      if (currency === "USD") currencyLabel = "دولار";
    }

    return `${formattedNumber} ${currencyLabel}`.trim();
  };

  const startingPrice =
    museum.startingPrice !== null &&
    museum.startingPrice !== undefined
      ? formatPrice(museum.startingPrice, museum.currency)
      : t.unavailable;

  const hasCoordinates =
    museum.latitude !== null &&
    museum.latitude !== undefined &&
    museum.longitude !== null &&
    museum.longitude !== undefined;

  const mapUrl = hasCoordinates
    ? `https://www.google.com/maps?q=${museum.latitude},${museum.longitude}`
    : museum.address
      ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(museum.address)}`
      : null;

  const images = Array.isArray(museum.images)
    ? museum.images.filter(Boolean).slice(0, 3)
    : museum.image
      ? [museum.image]
      : [];

  const { first, last } = splitTitle(name);

  const rows = [
    {
      label: t.openingHours,
      value: hours,
    },
    {
      label: t.startingPrice,
      value: startingPrice,
    },
    {
      label: t.location,
      value: mapUrl ? (
        <a
          href={mapUrl}
          target="_blank"
          rel="noopener noreferrer"
          style={{
            color: "var(--color-gold, #B38B45)",
            textDecoration: "underline",
            cursor: "pointer",
          }}
        >
          {t.viewMap}
        </a>
      ) : (
        t.unavailable
      ),
    },
    {
      label: t.city,
      value: city,
    },
  ];

  return (
    <div className={`museum-details-page ${isArabic ? "rtl" : ""}`}>
      <main
        className="museum-details-content md-content"
        dir={isArabic ? "rtl" : "ltr"}
      >
        {backLink}

        <div className="md-meta">
          <span className="md-city-pill">
            <MapPin size={12} />
            {city}
          </span>

          <span className="md-type-label">{type}</span>
        </div>

        <h1 className="md-title">
          {first} <span className="md-title-accent">{last}</span>
        </h1>

        <div className="md-layout">
          <div className="md-left">
            <div className={`md-gallery md-gallery--${images.length}`}>
              {images.map((src, i) => (
                <MuseumImage
                  key={`${src}-${i}`}
                  src={src}
                  alt={`${name} ${i + 1}`}
                  className={`md-img md-img--${i}`}
                />
              ))}
            </div>

            <section className="md-about">
              <h2>{t.about}</h2>
              <p>{description}</p>
            </section>
          </div>

          <aside className="md-info">
            <h2>{t.visitorInfo}</h2>

            <dl className="md-rows">
              {rows.map((r) => (
                <div className="md-row" key={r.label}>
                  <dt>{r.label}</dt>
                  <dd>{r.value}</dd>
                </div>
              ))}
            </dl>

            <a
              href={`${BASE}?page=booking&museumId=${museum.id}`}
              className="md-book"
            >
              {t.book}
            </a>
          </aside>
        </div>
      </main>
    </div>
  );
}

export default MuseumDetailsPage;
