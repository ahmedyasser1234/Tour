const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function seedRoutes() {
  const sharmLocations = [
    "Sharm El Sheikh Airport",
    "Nabq Bay (الغرقانة)",
    "Naama Bay",
    "Hadaba (الهضبة)",
    "Old Market (السوق القديم)",
    "Soho Square",
    "Shark's Bay",
    "Travco Marina (مارينا)",
    "Montazah",
    "Hotels Area (الفنادق)"
  ];

  const routes = [];
  const defaultPrice = 15; // default $15 for local transfers

  for (let i = 0; i < sharmLocations.length; i++) {
    for (let j = 0; j < sharmLocations.length; j++) {
      if (i !== j) {
        routes.push({
          pickup: sharmLocations[i],
          dropoff: sharmLocations[j],
          price: defaultPrice,
          category: 'SHARM'
        });
      }
    }
  }

  try {
    console.log(`Adding ${routes.length} local routes...`);
    // Delete old SHARM routes (optional) to avoid duplicates, but maybe they have existing ones?
    // Let's just create new ones and maybe they will have duplicates, it's fine since we filter by Set in frontend.
    // Actually let's delete existing SHARM routes first to cleanly replace them.
    await prisma.route.deleteMany({
      where: { category: 'SHARM' }
    });
    
    await prisma.route.createMany({
      data: routes
    });
    console.log('Routes added successfully!');
  } catch (error) {
    console.error('Error seeding routes:', error);
  } finally {
    await prisma.$disconnect();
  }
}

seedRoutes();
