import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  const hashedPassword = await bcrypt.hash('admin123', 10);
  
  await prisma.user.upsert({
    where: { email: 'admin@sinai.com' },
    update: {},
    create: {
      email: 'admin@sinai.com',
      password: hashedPassword,
      firstName: 'Admin',
      lastName: 'User',
      role: 'ADMIN',
      isVerified: true,
    },
  });

  // Clear existing to avoid duplicates during seeding
  await prisma.service.deleteMany();
  await prisma.destination.deleteMany();

  const services = [
    // TRANSFERS
    { type: 'TRANSFER', name: 'Airport to Sharm City Center', description: 'Luxury SUV', price: 50, capacity: 4, imageUrl: '/suv.png' },
    { type: 'TRANSFER', name: 'Sharm El Sheikh to Dahab', description: 'Premium Van', price: 120, capacity: 8, imageUrl: '/transfer-van.png' },
    { type: 'TRANSFER', name: 'Airport to Taba Resort', description: 'First Class Sedan', price: 200, capacity: 3, imageUrl: '/suv.png' },
    
    // TOUR_SAFARI
    { type: 'TOUR_SAFARI', name: 'Sunset Quad Biking in Sharm', description: '3 Hours - Adventure', price: 40, imageUrl: '/safari.png' },
    { type: 'TOUR_SAFARI', name: 'Bedouin Dinner & Stargazing', description: '5 Hours - Cultural', price: 65, imageUrl: '/safari-dahab.png' },
    { type: 'TOUR_SAFARI', name: 'Colored Canyon Jeep Safari', description: 'Full Day - Exploration', price: 85, imageUrl: '/safari.png' },

    // YACHT
    { type: 'YACHT', name: 'VIP Private Yacht Rental', description: 'Full Day - Luxury', price: 500, imageUrl: '/yacht.png' },
    { type: 'YACHT', name: 'Sunset Romantic Cruise', description: '3 Hours - Couples', price: 150, imageUrl: '/yacht.png' },
    { type: 'YACHT', name: 'Ras Mohammed Snorkeling', description: 'Half Day - Adventure', price: 80, imageUrl: '/yacht-snorkeling.png' },

    // WATER_SPORTS
    { type: 'WATER_SPORTS', name: 'Parasailing Experience', description: '15 Mins - Thrill', price: 45, imageUrl: '/water-sports.png' },
    { type: 'WATER_SPORTS', name: 'Banana Boat Group Ride', description: '20 Mins - Fun', price: 15, imageUrl: '/banana-boat.png' },
    { type: 'WATER_SPORTS', name: 'Glass Bottom Boat Tour', description: '1 Hour - Family', price: 25, imageUrl: '/glass-bottom.png' }
  ];

  for (const s of services) {
    await prisma.service.create({ data: s });
  }

  const destinations = [
    { name: 'Sharm El Sheikh', description: 'The city of peace and luxury.', imageUrl: '/sharm.png' },
    { name: 'Dahab', description: 'A laid-back paradise for divers.', imageUrl: '/dahab.png' },
    { name: 'Taba', description: 'Beautiful borders and mountains.', imageUrl: '/taba.png' },
    { name: 'Blue Hole', description: 'World famous diving spot.', imageUrl: '/blue-hole.png' },
  ];

  for (const d of destinations) {
    await prisma.destination.create({ data: d });
  }

  console.log('Database Seeding completed!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
