const fs = require('fs');
const path = require('path');

const locales = ['ar', 'en', 'it', 'ru', 'de', 'fr'];

const translations = {
  ar: {
    sinai: "داخل جنوب سيناء",
    pickupLabelLocal: "منطقة الانطلاق",
    dropoffLabelLocal: "منطقة الوصول",
    choosePickup: "-- اختر منطقة الانطلاق --",
    chooseDropoff: "-- اختر منطقة الوصول --",
    exactPickupLabel: "التفاصيل (الفندق / رقم الرحلة)",
    exactPickupPlaceholder: "مثال: فندق ريكسوس، أو رحلة MS312",
    exactDropoffLabel: "التفاصيل (اسم الفندق أو العنوان)",
    exactDropoffPlaceholder: "مثال: فندق سافوي، أو ميدان سوهو",
    selectedCar: "السيارة المختارة:",
    availableCars: "(Cars) السيارات المتاحة",
    transferCar: "سيارة انتقال",
    upTo: "حتى",
    passengersText: "ركاب",
    standardCapacity: "سعة قياسية",
    model: "موديل",
    viewDetails: "عرض التفاصيل",
    bookNow: "احجز الآن",
  },
  en: {
    sinai: "Inside South Sinai",
    pickupLabelLocal: "Pickup Area",
    dropoffLabelLocal: "Dropoff Area",
    choosePickup: "-- Choose Pickup Area --",
    chooseDropoff: "-- Choose Dropoff Area --",
    exactPickupLabel: "Details (Hotel / Flight Number)",
    exactPickupPlaceholder: "e.g., Rixos Hotel, or Flight MS312",
    exactDropoffLabel: "Details (Hotel Name or Address)",
    exactDropoffPlaceholder: "e.g., Savoy Hotel, or Soho Square",
    selectedCar: "Selected Car:",
    availableCars: "Available Cars",
    transferCar: "Transfer Car",
    upTo: "Up to",
    passengersText: "passengers",
    standardCapacity: "Standard Capacity",
    model: "Model",
    viewDetails: "View Details",
    bookNow: "Book Now",
  },
  it: {
    sinai: "All'interno del Sud Sinai",
    pickupLabelLocal: "Area di Partenza",
    dropoffLabelLocal: "Area di Arrivo",
    choosePickup: "-- Scegli Area di Partenza --",
    chooseDropoff: "-- Scegli Area di Arrivo --",
    exactPickupLabel: "Dettagli (Hotel / Numero di Volo)",
    exactPickupPlaceholder: "es. Hotel Rixos, o Volo MS312",
    exactDropoffLabel: "Dettagli (Nome Hotel o Indirizzo)",
    exactDropoffPlaceholder: "es. Hotel Savoy, o Soho Square",
    selectedCar: "Auto Selezionata:",
    availableCars: "Auto Disponibili",
    transferCar: "Auto di Trasferimento",
    upTo: "Fino a",
    passengersText: "passeggeri",
    standardCapacity: "Capacità Standard",
    model: "Modello",
    viewDetails: "Vedi Dettagli",
    bookNow: "Prenota Ora",
  },
  ru: {
    sinai: "Внутри Южного Синая",
    pickupLabelLocal: "Район Отправления",
    dropoffLabelLocal: "Район Прибытия",
    choosePickup: "-- Выберите район отправления --",
    chooseDropoff: "-- Выберите район прибытия --",
    exactPickupLabel: "Детали (Отель / Номер Рейса)",
    exactPickupPlaceholder: "напр., Rixos Hotel или рейс MS312",
    exactDropoffLabel: "Детали (Название Отеля или Адрес)",
    exactDropoffPlaceholder: "напр., Savoy Hotel или Soho Square",
    selectedCar: "Выбранный Автомобиль:",
    availableCars: "Доступные Автомобили",
    transferCar: "Трансферный Автомобиль",
    upTo: "До",
    passengersText: "пассажиров",
    standardCapacity: "Стандартная Вместимость",
    model: "Модель",
    viewDetails: "Подробнее",
    bookNow: "Забронировать",
  },
  de: {
    sinai: "Innerhalb Süd-Sinai",
    pickupLabelLocal: "Abholbereich",
    dropoffLabelLocal: "Zielbereich",
    choosePickup: "-- Wählen Sie den Abholbereich --",
    chooseDropoff: "-- Wählen Sie den Zielbereich --",
    exactPickupLabel: "Details (Hotel / Flugnummer)",
    exactPickupPlaceholder: "z.B. Rixos Hotel oder Flug MS312",
    exactDropoffLabel: "Details (Hotelname oder Adresse)",
    exactDropoffPlaceholder: "z.B. Savoy Hotel oder Soho Square",
    selectedCar: "Ausgewähltes Auto:",
    availableCars: "Verfügbare Autos",
    transferCar: "Transfer-Auto",
    upTo: "Bis zu",
    passengersText: "Passagiere",
    standardCapacity: "Standardkapazität",
    model: "Modell",
    viewDetails: "Details Anzeigen",
    bookNow: "Jetzt Buchen",
  },
  fr: {
    sinai: "À l'intérieur du Sinaï du Sud",
    pickupLabelLocal: "Zone de Départ",
    dropoffLabelLocal: "Zone d'Arrivée",
    choosePickup: "-- Choisissez la zone de départ --",
    chooseDropoff: "-- Choisissez la zone d'arrivée --",
    exactPickupLabel: "Détails (Hôtel / Numéro de Vol)",
    exactPickupPlaceholder: "ex: Hôtel Rixos, ou Vol MS312",
    exactDropoffLabel: "Détails (Nom de l'Hôtel ou Adresse)",
    exactDropoffPlaceholder: "ex: Hôtel Savoy, ou Soho Square",
    selectedCar: "Voiture Sélectionnée:",
    availableCars: "Voitures Disponibles",
    transferCar: "Voiture de Transfert",
    upTo: "Jusqu'à",
    passengersText: "passagers",
    standardCapacity: "Capacité Standard",
    model: "Modèle",
    viewDetails: "Voir Détails",
    bookNow: "Réserver",
  }
};

locales.forEach(loc => {
  const filePath = path.join(__dirname, 'messages', `${loc}.json`);
  if (fs.existsSync(filePath)) {
    const data = JSON.parse(fs.readFileSync(filePath, 'utf8'));
    
    if (!data.transferForm) data.transferForm = {};
    
    // Merge new translations
    data.transferForm = {
      ...data.transferForm,
      ...translations[loc]
    };

    fs.writeFileSync(filePath, JSON.stringify(data, null, 2));
    console.log(`Updated ${loc}.json`);
  }
});
