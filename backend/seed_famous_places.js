const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function seedFamousLocations() {
  const famousLocations = [
    // المطارات والمناطق الرئيسية
    "مطار شرم الشيخ الدولي (Airport)",
    "خليج نعمة (Naama Bay)",
    "خليج القرش (Shark's Bay)",
    "الغرقانة (Nabq Bay)",
    "الهضبة (Hadaba)",
    "السوق القديم (Old Market)",
    "المنتزه (Montazah)",
    "مارينا ترافكو (Travco Marina)",
    
    // الفنادق والمنتجعات الشهيرة
    "ريكسوس بريميوم سيجيت (Rixos Premium)",
    "فندق فور سيزونز (Four Seasons)",
    "منتجع سافوي (Savoy Hotel)",
    "ستيلا دي ماري (Stella Di Mare)",
    "صن رايز أرابيان (Sunrise Arabian)",
    "الباتروس بالاس (Albatros Palace)",
    "شتايجنبرجر ألكازار (Steigenberger Alcazar)",
    "دومينا كورال باي (Domina Coral Bay)",
    "أكوا بلو شرم (Aqua Blu)",
    
    // الأماكن السياحية والترفيهية
    "سوهو سكوير (Soho Square)",
    "فرشة كافيه (Farsha Cafe)",
    "هوليوود شرم الشيخ (Hollywood)",
    "كليو بارك (Cleo Park)",
    "عروض الدولفين (Dolphina Park)"
  ];

  const routes = [];
  const defaultPrice = 15; // default $15 for local transfers

  for (let i = 0; i < famousLocations.length; i++) {
    for (let j = 0; j < famousLocations.length; j++) {
      if (i !== j) {
        routes.push({
          pickup: famousLocations[i],
          dropoff: famousLocations[j],
          price: defaultPrice,
          category: 'SHARM'
        });
      }
    }
  }

  try {
    console.log(`Adding ${routes.length} local routes for famous places and hotels...`);
    // Delete old SHARM routes to replace them with the new expanded list
    await prisma.route.deleteMany({
      where: { category: 'SHARM' }
    });
    
    await prisma.route.createMany({
      data: routes
    });
    console.log('Famous places and hotels added successfully!');
  } catch (error) {
    console.error('Error seeding routes:', error);
  } finally {
    await prisma.$disconnect();
  }
}

seedFamousLocations();
