
import { useEffect, useState } from "react";
import "../styles/MuseumsPage.css";
import heroBg from "../assets/images/hero-bg.png";
import Hero from "../components/Hero";
import MuseumList from "../components/MuseumList";
import axiosClient from "../api/axiosClient";
import { preloadMuseumImages } from "../components/MuseumImage";
import { useLanguage } from "../context/LanguageContext";

// Translations are for display only.
// Original museum data continues to come from the backend.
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
      description: "يُعد من أروع المتاحف في مصر، ويعرض قطعًا أثرية فريدة من طيبة القديمة.",
    },
    5: {
      name: "متحف التحنيط",
      description: "يقع على كورنيش النيل في الأقصر، ويعرض أدوات التحنيط والتوابيت والحيوانات المحنطة والمراكب الجنائزية.",
    },
    6: {
      name: "متحف النوبة",
      description: "يحتفي بتاريخ النوبة وتراثها، ويعرض آثارًا تم إنقاذها بعد بناء السد العالي.",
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
      description: "تأسس عام 1892، ويضم منحوتات وفسيفساء وكنوزًا من العصرين البطلمي والروماني في الإسكندرية.",
    },
    11: {
      name: "متحف المجوهرات الملكية",
      description: "يقع في قصر الأميرة فاطمة الزهراء، ويعرض مجوهرات وتيجان وكنوز أسرة محمد علي.",
    },
    12: {
      name: "متحف قصر المنيل",
      description: "قصر الأمير محمد علي توفيق في جزيرة الروضة، ويجمع بين الطرز العثمانية والمغربية والفارسية.",
    },
    13: {
      name: "متحف قصر عابدين",
      description: "كان مقرًا لحكام مصر منذ عام 1874، وتعرض متاحفه الأسلحة الملكية والهدايا والوثائق التاريخية.",
    },
    14: {
      name: "متحف جاير أندرسون",
      description: "يتكون من منزلين تاريخيين بجوار مسجد ابن طولون، ويضم مجموعة من المقتنيات الإسلامية والفرعونية والآسيوية.",
    },
    15: {
      name: "متحف إيمحتب",
      description: "يقع عند مدخل سقارة، ويكرّم إيمحتب مهندس الهرم المدرج، ويعرض مكتشفات أثرية من المنطقة.",
    },
    16: {
      name: "متحف التمساح",
      description: "يقع بجوار معبد كوم أمبو، ويعرض تماسيح محنطة ترتبط بعبادة الإله سوبك.",
    },
    17: {
      name: "قصر البارون إمبان",
      description: "قصر مستوحى من المعابد الهندوسية، بناه البارون البلجيكي إدوارد إمبان عام 1911.",
    },
    18: {
      name: "متحف الغردقة",
      description: "أول متحف للآثار على ساحل البحر الأحمر، ويعرض قطعًا أثرية توضح الحياة اليومية للمصريين عبر العصور.",
    },
    19: {
      name: "متحف محمد محمود خليل",
      description: "قصر على النيل يضم مجموعة مميزة من الفن الأوروبي، بأعمال لفنانين مثل فان جوخ ومونيه ورينوار.",
    },
    20: {
      name: "متحف الآثار بمكتبة الإسكندرية",
      description: "يقع داخل مكتبة الإسكندرية الجديدة، ويعرض قطعًا أثرية من العصر الفرعوني حتى العصر الإسلامي.",
    },
  },

  ES: {
    1: {
      name: "Gran Museo Egipcio",
      description: "El museo arqueológico más grande del mundo dedicado a una sola civilización. Alberga miles de piezas, incluida la colección de Tutankamón.",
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
      description: "Uno de los museos más destacados de Egipto, con piezas únicas de la antigua Tebas.",
    },
    5: {
      name: "Museo de la Momificación",
      description: "Situado en la cornisa del Nilo en Luxor, está dedicado al arte de la momificación egipcia.",
    },
    6: {
      name: "Museo Nubio",
      description: "Celebra la historia y el patrimonio de Nubia y presenta objetos rescatados tras la construcción de la Gran Presa.",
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
      description: "Cuenta la historia de Alejandría desde la época faraónica hasta la era moderna.",
    },
    10: {
      name: "Museo Grecorromano",
      description: "Fundado en 1892, alberga esculturas, mosaicos y tesoros de las épocas ptolemaica y romana de Alejandría.",
    },
    11: {
      name: "Museo Real de Joyas",
      description: "Ubicado en el palacio de la princesa Fatma Al-Zahraa, exhibe joyas, coronas y tesoros de la dinastía de Mohamed Ali.",
    },
    12: {
      name: "Museo del Palacio de Manial",
      description: "El palacio del príncipe Mohamed Ali Tewfik combina estilos otomano, morisco y persa.",
    },
    13: {
      name: "Museo del Palacio de Abdeen",
      description: "Fue residencia de los gobernantes de Egipto desde 1874. Sus museos muestran armas reales, regalos y documentos históricos.",
    },
    14: {
      name: "Museo Gayer-Anderson",
      description: "Dos casas históricas junto a la mezquita de Ibn Tulun, con colecciones islámicas, faraónicas y asiáticas.",
    },
    15: {
      name: "Museo Imhotep",
      description: "En la entrada de Saqqara, rinde homenaje a Imhotep y presenta hallazgos arqueológicos de la zona.",
    },
    16: {
      name: "Museo del Cocodrilo",
      description: "Junto al templo de Kom Ombo, expone cocodrilos momificados relacionados con el dios Sobek.",
    },
    17: {
      name: "Palacio del Barón Empain",
      description: "Palacio inspirado en los templos hindúes, construido en 1911 por el barón belga Edouard Empain.",
    },
    18: {
      name: "Museo de Hurghada",
      description: "El primer museo de antigüedades de la costa del mar Rojo, con piezas sobre la vida cotidiana de los egipcios.",
    },
    19: {
      name: "Museo Mohamed Mahmoud Khalil",
      description: "Un palacio junto al Nilo que alberga una colección de arte europeo con obras de Van Gogh, Monet y Renoir.",
    },
    20: {
      name: "Museo de Antigüedades de la Biblioteca de Alejandría",
      description: "Dentro de la nueva Biblioteca de Alejandría, muestra piezas desde la época faraónica hasta la islámica.",
    },
  },

  IT: {
    1: {
      name: "Grande Museo Egizio",
      description: "Il più grande museo archeologico al mondo dedicato a una sola civiltà. Ospita migliaia di reperti, inclusa la collezione di Tutankhamon.",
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
      description: "Uno dei musei più prestigiosi d'Egitto, espone reperti unici dell'antica Tebe.",
    },
    5: {
      name: "Museo della Mummificazione",
      description: "Situato sulla corniche del Nilo a Luxor, è dedicato all'antica arte egizia della mummificazione.",
    },
    6: {
      name: "Museo Nubiano",
      description: "Celebra la storia e il patrimonio della Nubia ed espone reperti salvati dopo la costruzione della Grande Diga.",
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
      description: "Racconta la storia di Alessandria dall'epoca faraonica ai tempi moderni.",
    },
    10: {
      name: "Museo Greco-Romano",
      description: "Fondato nel 1892, ospita sculture, mosaici e tesori delle epoche tolemaica e romana di Alessandria.",
    },
    11: {
      name: "Museo dei Gioielli Reali",
      description: "Ospitato nel palazzo della principessa Fatma Al-Zahraa, espone gioielli, corone e tesori della dinastia di Mohamed Ali.",
    },
    12: {
      name: "Museo del Palazzo di Manial",
      description: "Il palazzo del principe Mohamed Ali Tewfik unisce stili ottomano, moresco e persiano.",
    },
    13: {
      name: "Museo del Palazzo di Abdeen",
      description: "Fu la residenza dei governanti egiziani dal 1874. I musei espongono armi reali, doni e documenti storici.",
    },
    14: {
      name: "Museo Gayer-Anderson",
      description: "Due abitazioni storiche accanto alla moschea di Ibn Tulun, con collezioni islamiche, faraoniche e asiatiche.",
    },
    15: {
      name: "Museo Imhotep",
      description: "All'ingresso di Saqqara, rende omaggio a Imhotep ed espone reperti archeologici della zona.",
    },
    16: {
      name: "Museo del Coccodrillo",
      description: "Accanto al tempio di Kom Ombo, espone coccodrilli mummificati legati al dio Sobek.",
    },
    17: {
      name: "Palazzo del Barone Empain",
      description: "Un palazzo ispirato ai templi induisti, costruito nel 1911 dal barone belga Edouard Empain.",
    },
    18: {
      name: "Museo di Hurghada",
      description: "Il primo museo archeologico sulla costa del Mar Rosso, con reperti sulla vita quotidiana degli egiziani.",
    },
    19: {
      name: "Museo Mohamed Mahmoud Khalil",
      description: "Un palazzo sul Nilo che ospita una collezione d'arte europea con opere di Van Gogh, Monet e Renoir.",
    },
    20: {
      name: "Museo delle Antichità della Biblioteca di Alessandria",
      description: "All'interno della nuova Biblioteca di Alessandria, espone reperti dall'epoca faraonica a quella islamica.",
    },
  },
};

const translations = {
  EN: {
    loading: "Loading museums...",
    error: "Failed to load museums. Please try again.",
    empty: (query) => `No museums found for "${query}"`,
    cities: {
      Giza: "Giza",
      Cairo: "Cairo",
      Luxor: "Luxor",
      Aswan: "Aswan",
      Alexandria: "Alexandria",
      "Red Sea": "Red Sea",
    },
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
  },

  AR: {
    loading: "جاري تحميل المتاحف...",
    error: "حدث خطأ أثناء تحميل المتاحف. حاول مرة أخرى.",
    empty: (query) => `لم يتم العثور على متاحف تطابق "${query}"`,
    cities: {
      Giza: "الجيزة",
      Cairo: "القاهرة",
      Luxor: "الأقصر",
      Aswan: "أسوان",
      Alexandria: "الإسكندرية",
      "Red Sea": "البحر الأحمر",
    },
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
  },

  ES: {
    loading: "Cargando museos...",
    error: "No se pudieron cargar los museos. Inténtalo de nuevo.",
    empty: (query) => `No se encontraron museos para "${query}"`,
    cities: {
      Giza: "Guiza",
      Cairo: "El Cairo",
      Luxor: "Luxor",
      Aswan: "Asuán",
      Alexandria: "Alejandría",
      "Red Sea": "Mar Rojo",
    },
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
  },

  IT: {
    loading: "Caricamento dei musei...",
    error: "Impossibile caricare i musei. Riprova.",
    empty: (query) => `Nessun museo trovato per "${query}"`,
    cities: {
      Giza: "Giza",
      Cairo: "Il Cairo",
      Luxor: "Luxor",
      Aswan: "Assuan",
      Alexandria: "Alessandria",
      "Red Sea": "Mar Rosso",
    },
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
  },
};

function MuseumsPage({ query = "" }) {
  const { language } = useLanguage();

  const currentLanguage = String(language || "EN").toUpperCase();
  const isArabic = currentLanguage === "AR";
  const t = translations[currentLanguage] || translations.EN;

  const [museums, setMuseums] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    const controller = new AbortController();

    const fetchMuseums = async () => {
      try {
        setLoading(true);
        setError(false);

        const response = await axiosClient.get("/api/museums", {
          params: query.trim() ? { search: query.trim() } : {},
          signal: controller.signal,
        });

        const result = response.data;

        const museumsData = Array.isArray(result)
          ? result
          : result?.museums;

        if (!Array.isArray(museumsData)) {
          throw new Error("Invalid museums response");
        }

        if (controller.signal.aborted) return;

        // Preload all museum images in the background
        const allMuseumImages = museumsData.flatMap((museum) => {
          const images = Array.isArray(museum.images)
            ? museum.images
            : [];

          return [museum.image, ...images].filter(Boolean);
        });

        preloadMuseumImages([...new Set(allMuseumImages)]);

        setMuseums(museumsData);
      } catch (err) {
        if (
          err.name !== "CanceledError" &&
          err.name !== "AbortError"
        ) {
          setMuseums([]);
          setError(true);
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    fetchMuseums();

    return () => controller.abort();
  }, [query]);

  // Translate museum card content without changing backend data
  const displayedMuseums = museums.map((museum) => {
    const translatedMuseum =
      museumTranslations[currentLanguage]?.[museum.id] || {};

    return {
      ...museum,
      name: translatedMuseum.name || museum.name,
      description:
        translatedMuseum.description || museum.description,
      city: t.cities?.[museum.city] || museum.city,
      category:
        t.categories?.[museum.category] || museum.category,
    };
  });

  return (
    <main
      className={`museums-page ${isArabic ? "rtl" : ""}`}
      dir={isArabic ? "rtl" : "ltr"}
    >
      <div className="museums-page__bg">
        <img src={heroBg} alt="" />
      </div>

      <Hero />

      <section className="museums-page__body">
        {loading ? (
          <p
            style={{
              width: "100%",
              padding: "48px 16px",
              textAlign: "center",
              fontSize: "18px",
              color: "var(--color-muted)",
            }}
          >
            {t.loading}
          </p>
        ) : error ? (
          <p
            style={{
              width: "100%",
              padding: "48px 16px",
              textAlign: "center",
              fontSize: "18px",
              color: "var(--color-muted)",
            }}
          >
            {t.error}
          </p>
        ) : displayedMuseums.length > 0 ? (
          <MuseumList museums={displayedMuseums} />
        ) : (
          <p
            style={{
              width: "100%",
              padding: "48px 16px",
              textAlign: "center",
              fontSize: "18px",
              color: "var(--color-muted)",
            }}
          >
            {t.empty(query)}
          </p>
        )}
      </section>
    </main>
  );
}

export default MuseumsPage;
