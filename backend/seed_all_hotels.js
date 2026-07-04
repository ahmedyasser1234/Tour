const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function seedAllHotelsAndPlaces() {
  const locations = [
    // --- المطارات والمناطق الرئيسية والمزارات ---
    "مطار شرم الشيخ الدولي (Sharm Airport)",
    "خليج نعمة (Naama Bay)",
    "خليج القرش (Shark's Bay)",
    "الغرقانة (Nabq Bay)",
    "الهضبة (Hadaba)",
    "السوق القديم (Old Market)",
    "المنتزه (Montazah)",
    "مارينا ترافكو (Travco Marina)",
    "سوهو سكوير (Soho Square)",
    "فرشة كافيه (Farsha Cafe)",
    "هوليوود شرم الشيخ (Hollywood)",
    "كليو بارك (Cleo Park)",
    "عروض الدولفين (Dolphina Park)",
    "بورتو شرم (Porto Sharm)",
    "محمية رأس محمد (Ras Mohammed)",

    // --- فنادق ومنتجعات (شاملة) ---
    "Rixos Premium Seagate (ريكسوس بريميوم سيجيت)",
    "Rixos Sharm El Sheikh (ريكسوس شرم الشيخ)",
    "Rixos Radamis (ريكسوس راداميس)",
    "Golf Villas Sharm El Sheikh by Rixos (فيلات جولف ريكسوس)",
    "Four Seasons Resort (فور سيزونز)",
    "Savoy Hotel (سافوي)",
    "Royal Savoy (رويال سافوي)",
    "Stella Di Mare Beach Hotel (ستيلا دي ماري)",
    "Sunrise Arabian Beach Resort (صن رايز أرابيان)",
    "Sunrise Montemare Resort (صن رايز مونتيمار)",
    "Sunrise Diamond Beach Resort (صن رايز دايموند)",
    "Sunrise Remal Beach (صن رايز رمال بيتش)",
    "Sunrise Remal Resort (صن رايز رمال ريزورت)",
    "Meraki Resort Sharm El Sheikh (ميراكي ريزورت)",
    "White Hills Resort (وايت هيلز)",
    "Albatros Palace Resort (الباتروس بالاس)",
    "Royal Albatros Moderna (رويال الباتروس مودرنا)",
    "Albatros Aqua Park (الباتروس أكوا بارك)",
    "Albatros Laguna Vista (الباتروس لاجونا فيستا)",
    "Pickalbatros Royal Grand Sharm (رويال جراند شرم)",
    "Steigenberger Alcazar (شتايجنبرجر ألكازار)",
    "Domina Coral Bay (دومينا كورال باي)",
    "Aqua Blu Sharm (أكوا بلو)",
    "Coral Sea Sensatori (كورال سي سينساتوري)",
    "Coral Sea Holiday Resort (كورال سي هوليداي)",
    "Coral Sea Waterworld (كورال سي ووتر وورلد)",
    "Sultan Gardens Resort (سلطان جاردنز)",
    "Mövenpick Resort (موفنبيك)",
    "Naama Bay Promenade Beach Resort (نعمة باي بروميناد)",
    "Novotel Sharm El Sheikh (نوفوتيل)",
    "Maritim Jolie Ville Resort & Casino (جولي فيل كازينو)",
    "Jolie Ville Golf & Resort (جولي فيل جولف)",
    "Baron Resort (بارون ريزورت)",
    "Baron Palms Resort (بارون بالامز)",
    "Cleopatra Luxury Resort (كليوباترا لاكشري)",
    "Concorde El Salam (كونكورد السلام)",
    "Sierra Sharm El Sheikh (سييرا)",
    "Grand Rotana Resort & Spa (جراند روتانا)",
    "Monte Carlo Sharm Resort & Spa (مونت كارلو)",
    "Royal Monte Carlo (رويال مونت كارلو)",
    "Renaissance Golden View Beach Resort (رينيسانس جولدن فيو)",
    "Reef Oasis Beach Resort (ريف أوازيس بيتش)",
    "Reef Oasis Blue Bay Resort (ريف أوازيس بلو باي)",
    "Jaz Fanara Resort (جاز فنارة)",
    "Jaz Mirabel Beach (جاز ميرابل)",
    "Jaz Belvedere (جاز بلفيدير)",
    "Iberotel Palace (أيبيروتيل بالاس)",
    "Xperience Sea Breeze Resort (إكسبرينس سي بريز)",
    "Xperience Kiroseiz Premier (إكسبرينس كيروسيز)",
    "Xperience St. George Homestay (إكسبرينس سانت جورج)",
    "Charmillion Club Resort (شارميليون كلوب)",
    "Charmillion Sea Life Resort (شارميليون سي لايف)",
    "Charmillion Gardens Aqua Park (شارميليون جاردنز)",
    "Park Regency (بارك ريجينسي / حياة ريجينسي سابقاً)",
    "Sharm Dreams Resort (شرم دريمز)",
    "Tropitel Naama Bay (تروبيتل نعمة باي)",
    "Marina Sharm Hotel (مارينا شرم)",
    "Naama Blue Hotel (نعمة بلو)",
    "Oonas Dive Club Hotel (أوناس دايف كلوب)",
    "Camel Dive Club & Hotel (كامل دايف كلوب)",
    "Ghazala Beach Hotel (غزالة بيتش)",
    "Ghazala Gardens Hotel (غزالة جاردنز)",
    "Fayrouz Resort (فيروز ريزورت)",
    "Amphoras Beach Resort (أمفوراس بيتش)",
    "Parrotel Beach Resort (باروتيل بيتش / راديسون بلو سابقاً)",
    "Parrotel Aqua Park Resort (باروتيل أكوا بارك)",
    "Rehana Royal Beach Resort (ريحانة رويال بيتش)",
    "Rehana Sharm Resort (ريحانة شرم)",
    "Amwaj Oyoun Resort & Spa (أمواج عيون)",
    "Regency Plaza Aqua Park (ريجنسي بلازا)",
    "Sea Beach Aqua Park (سي بيتش أكوا بارك)",
    "Nubian Village (النوبيان فيلدج)",
    "Nubian Island (النوبيان أيلاند)",
    "Pyramisa Beach Resort (بيراميزا بيتش)",
    "Dive Inn Resort (دايف إن)",
    "Verginia Sharm Resort (فرجينيا شرم)",
    "Safir Sharm Waterfalls Resort (سفير شرم ووترفولز)",
    "IL Mercato Hotel & Spa (إل ميركاتو)",
    "Gafy Resort Aqua Park (غافي ريزورت)",
    "Aurora Oriental Resort (أورورا أورينتال)",
    "Sharm Grand Plaza Resort (شرم جراند بلازا)",
    "Ivy Cyrene Island Hotel (أيفي سيرين أيلاند)",
    "Ivy Cyrene Sharm Resort (أيفي سيرين شرم)",
    "Sharm Cliff Resort (شرم كليف)",
    "Sharm Holiday Resort (شرم هوليداي)",
    "Naama Inn Hotel (نعمة إن)"
  ];

  const routes = [];
  const defaultPrice = 15; // default $15

  console.log(`Generating routes for ${locations.length} locations...`);
  
  for (let i = 0; i < locations.length; i++) {
    for (let j = 0; j < locations.length; j++) {
      if (i !== j) {
        routes.push({
          pickup: locations[i],
          dropoff: locations[j],
          price: defaultPrice,
          category: 'SHARM'
        });
      }
    }
  }

  try {
    console.log(`Inserting ${routes.length} combinations into database...`);
    // Delete old SHARM routes to replace them
    await prisma.route.deleteMany({
      where: { category: 'SHARM' }
    });
    
    // Prisma createMany is efficient, but SQLite might have a parameter limit for massive inserts
    // 86 * 85 = 7310 records. SQLite max parameters is 32766.
    // We can insert them in chunks to be safe.
    const chunkSize = 1000;
    for (let i = 0; i < routes.length; i += chunkSize) {
      const chunk = routes.slice(i, i + chunkSize);
      await prisma.route.createMany({
        data: chunk
      });
      console.log(`Inserted chunk ${i} to ${i + chunk.length}`);
    }
    
    console.log('All hotels and places added successfully!');
  } catch (error) {
    console.error('Error seeding routes:', error);
  } finally {
    await prisma.$disconnect();
  }
}

seedAllHotelsAndPlaces();
