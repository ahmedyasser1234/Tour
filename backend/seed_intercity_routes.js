const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function seedIntercity() {
  const governoratesAndCities = [
    "القاهرة (Cairo)",
    "الإسكندرية (Alexandria)",
    "المنصورة (Mansoura)",
    "طنطا (Tanta)",
    "الزقازيق (Zagazig)",
    "بورسعيد (Port Said)",
    "الإسماعيلية (Ismailia)",
    "السويس (Suez)",
    "دمياط (Damietta)",
    "شبين الكوم - المنوفية (Shibin El Kom)",
    "دمنهور (Damanhour)",
    "بنها (Banha)",
    "كفر الشيخ (Kafr El Sheikh)",
    "الفيوم (Faiyum)",
    "بني سويف (Beni Suef)",
    "المنيا (Minya)",
    "أسيوط (Asyut)",
    "سوهاج (Sohag)",
    "قنا (Qena)",
    "الأقصر (Luxor)",
    "أسوان (Aswan)",
    "الغردقة (Hurghada)",
    "الطور (El Tor)",
    "دهب (Dahab)",
    "نويبع (Nuweiba)",
    "طابا (Taba)",
    "سانت كاترين (St. Catherine)"
  ];

  const routes = [];
  const sharm = "شرم الشيخ (Sharm El Sheikh)";
  const defaultPrice = 50; // default intercity price, they can update later

  for (const city of governoratesAndCities) {
    // Route FROM City TO Sharm
    routes.push({
      pickup: city,
      dropoff: sharm,
      price: defaultPrice,
      category: 'INTERCITY',
      time: "10:00" // example default time
    });

    // Route FROM Sharm TO City
    routes.push({
      pickup: sharm,
      dropoff: city,
      price: defaultPrice,
      category: 'INTERCITY',
      time: "10:00"
    });
  }

  try {
    console.log(`Inserting ${routes.length} intercity routes...`);
    await prisma.route.deleteMany({
      where: { category: 'INTERCITY' }
    });
    
    await prisma.route.createMany({
      data: routes
    });
    console.log('Intercity routes seeded successfully!');
  } catch (error) {
    console.error('Error:', error);
  } finally {
    await prisma.$disconnect();
  }
}

seedIntercity();
