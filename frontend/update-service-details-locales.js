const fs = require('fs');
const path = require('path');

const localesDir = path.join(__dirname, 'messages');
const locales = ['ar', 'en', 'it', 'ru', 'de', 'fr'];

const newKeys = {
  ar: {
    loading: "جاري تحميل تفاصيل الخدمة...",
    notFound: "الخدمة غير موجودة",
    overview: "نظرة عامة",
    noDetails: "لا توجد تفاصيل إضافية مسجلة لهذه الخدمة حالياً.",
    includes: "ما تتضمنه الخدمة",
    priceStart: "السعر يبدأ من",
    perService: "/ للخدمة",
    maxCapacity: "أقصى عدد أفراد:",
    people: "أشخاص",
    type: "النوع:",
    modelYear: "موديل السنة:",
    bookNow: "احجز الآن"
  },
  en: {
    loading: "Loading service details...",
    notFound: "Service not found",
    overview: "Overview",
    noDetails: "No additional details available for this service currently.",
    includes: "What's included",
    priceStart: "Price starts from",
    perService: "/ service",
    maxCapacity: "Max capacity:",
    people: "people",
    type: "Type:",
    modelYear: "Model year:",
    bookNow: "Book Now"
  },
  it: {
    loading: "Caricamento dettagli servizio...",
    notFound: "Servizio non trovato",
    overview: "Panoramica",
    noDetails: "Nessun dettaglio aggiuntivo disponibile per questo servizio al momento.",
    includes: "Cosa è incluso",
    priceStart: "Il prezzo parte da",
    perService: "/ servizio",
    maxCapacity: "Capacità massima:",
    people: "persone",
    type: "Tipo:",
    modelYear: "Anno di modello:",
    bookNow: "Prenota Ora"
  },
  ru: {
    loading: "Загрузка деталей услуги...",
    notFound: "Услуга не найдена",
    overview: "Обзор",
    noDetails: "В настоящее время нет дополнительных сведений об этой услуге.",
    includes: "Что включено",
    priceStart: "Цена начинается от",
    perService: "/ за услугу",
    maxCapacity: "Максимальная вместимость:",
    people: "чел.",
    type: "Тип:",
    modelYear: "Год выпуска:",
    bookNow: "Забронировать"
  },
  de: {
    loading: "Servicedetails werden geladen...",
    notFound: "Service nicht gefunden",
    overview: "Überblick",
    noDetails: "Derzeit sind keine weiteren Details für diesen Service verfügbar.",
    includes: "Was ist inbegriffen",
    priceStart: "Preis ab",
    perService: "/ Service",
    maxCapacity: "Maximale Kapazität:",
    people: "Personen",
    type: "Typ:",
    modelYear: "Modelljahr:",
    bookNow: "Jetzt buchen"
  },
  fr: {
    loading: "Chargement des détails du service...",
    notFound: "Service non trouvé",
    overview: "Aperçu",
    noDetails: "Aucun détail supplémentaire disponible pour ce service actuellement.",
    includes: "Ce qui est inclus",
    priceStart: "Le prix commence à",
    perService: "/ service",
    maxCapacity: "Capacité maximale :",
    people: "personnes",
    type: "Type :",
    modelYear: "Année du modèle :",
    bookNow: "Réserver"
  }
};

locales.forEach(locale => {
  const filePath = path.join(localesDir, `${locale}.json`);
  if (fs.existsSync(filePath)) {
    try {
      const data = JSON.parse(fs.readFileSync(filePath, 'utf8'));
      
      data.serviceDetails = {
        ...(data.serviceDetails || {}),
        ...newKeys[locale]
      };
      
      fs.writeFileSync(filePath, JSON.stringify(data, null, 2), 'utf8');
      console.log(`Updated ${locale}.json`);
    } catch (e) {
      console.error(`Error processing ${locale}.json:`, e);
    }
  }
});
