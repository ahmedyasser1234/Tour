const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function test() {
  const services = await prisma.service.findMany({ take: 1 });
  if (services.length === 0) {
    console.log("No services found");
    return;
  }
  console.log("Found service ID:", services[0].id);

  try {
    const patchRes = await fetch(`http://localhost:3001/services/${services[0].id}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        name: "Test Update",
        description: "Test Update Desc",
        price: 500,
        type: services[0].type
      })
    });
    
    console.log('PATCH Status:', patchRes.status);
    console.log('PATCH Response:', await patchRes.text());
  } catch(e) {
    console.error(e);
  }
}

test().finally(() => prisma.$disconnect());
