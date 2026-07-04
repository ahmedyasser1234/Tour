const fs = require('fs');
const path = require('path');

const localesDir = path.join(__dirname, 'messages');

// Keys to add into each page's existing section
const additions = {
  ar: {
    safariPage:      { viewDetails: "عرض التفاصيل", noItems: "لا توجد رحلات سفاري متاحة حالياً." },
    yachtPage:       { viewDetails: "عرض التفاصيل", noItems: "لا توجد رحلات يخت متاحة حالياً." },
    waterSportsPage: { viewDetails: "عرض التفاصيل", noItems: "لا توجد ألعاب مائية متاحة حالياً." },
    dolphinShowPage: { viewDetails: "عرض التفاصيل", noItems: "لا توجد عروض دولفين متاحة حالياً." },
    nightClubPage:   { viewDetails: "عرض التفاصيل", noItems: "لا توجد حفلات متاحة حالياً." },
  },
  en: {
    safariPage:      { viewDetails: "View Details", noItems: "No safari trips available at the moment." },
    yachtPage:       { viewDetails: "View Details", noItems: "No yacht trips available at the moment." },
    waterSportsPage: { viewDetails: "View Details", noItems: "No water sports available at the moment." },
    dolphinShowPage: { viewDetails: "View Details", noItems: "No dolphin shows available at the moment." },
    nightClubPage:   { viewDetails: "View Details", noItems: "No night club events available at the moment." },
  },
  it: {
    safariPage:      { viewDetails: "Vedi Dettagli", noItems: "Nessun safari disponibile al momento." },
    yachtPage:       { viewDetails: "Vedi Dettagli", noItems: "Nessun viaggio in yacht disponibile al momento." },
    waterSportsPage: { viewDetails: "Vedi Dettagli", noItems: "Nessuno sport acquatico disponibile al momento." },
    dolphinShowPage: { viewDetails: "Vedi Dettagli", noItems: "Nessuno spettacolo di delfini disponibile al momento." },
    nightClubPage:   { viewDetails: "Vedi Dettagli", noItems: "Nessun evento notturno disponibile al momento." },
  },
  ru: {
    safariPage:      { viewDetails: "Подробнее", noItems: "Сафари-туры временно недоступны." },
    yachtPage:       { viewDetails: "Подробнее", noItems: "Яхтенные туры временно недоступны." },
    waterSportsPage: { viewDetails: "Подробнее", noItems: "Водные виды спорта временно недоступны." },
    dolphinShowPage: { viewDetails: "Подробнее", noItems: "Шоу дельфинов временно недоступно." },
    nightClubPage:   { viewDetails: "Подробнее", noItems: "Мероприятия в ночных клубах временно недоступны." },
  },
  de: {
    safariPage:      { viewDetails: "Details ansehen", noItems: "Derzeit keine Safaris verfügbar." },
    yachtPage:       { viewDetails: "Details ansehen", noItems: "Derzeit keine Yachttouren verfügbar." },
    waterSportsPage: { viewDetails: "Details ansehen", noItems: "Derzeit kein Wassersport verfügbar." },
    dolphinShowPage: { viewDetails: "Details ansehen", noItems: "Derzeit keine Delfinshows verfügbar." },
    nightClubPage:   { viewDetails: "Details ansehen", noItems: "Derzeit keine Nachtclub-Veranstaltungen verfügbar." },
  },
  fr: {
    safariPage:      { viewDetails: "Voir les détails", noItems: "Aucun safari disponible actuellement." },
    yachtPage:       { viewDetails: "Voir les détails", noItems: "Aucun voyage en yacht disponible actuellement." },
    waterSportsPage: { viewDetails: "Voir les détails", noItems: "Aucun sport nautique disponible actuellement." },
    dolphinShowPage: { viewDetails: "Voir les détails", noItems: "Aucun spectacle de dauphins disponible actuellement." },
    nightClubPage:   { viewDetails: "Voir les détails", noItems: "Aucun événement de night-club disponible actuellement." },
  },
};

const locales = ['ar', 'en', 'it', 'ru', 'de', 'fr'];

locales.forEach(locale => {
  const filePath = path.join(localesDir, `${locale}.json`);
  if (!fs.existsSync(filePath)) { console.warn(`Missing: ${locale}.json`); return; }
  
  try {
    const data = JSON.parse(fs.readFileSync(filePath, 'utf8'));
    const localeAdditions = additions[locale];
    
    Object.keys(localeAdditions).forEach(section => {
      if (!data[section]) data[section] = {};
      Object.assign(data[section], localeAdditions[section]);
    });
    
    fs.writeFileSync(filePath, JSON.stringify(data, null, 2), 'utf8');
    console.log(`✅ ${locale}.json`);
  } catch (e) {
    console.error(`❌ ${locale}.json:`, e.message);
  }
});

console.log('Done!');
