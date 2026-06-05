const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function main() {
  const username = 'admin@paramethrix.com';
  const tempPassword = 'Ab12345#';
  const passwordHash = await bcrypt.hash(tempPassword, 10);

  // Check if admin already exists
  const existing = await prisma.adminUser.findUnique({
    where: { username }
  });

  if (!existing) {
    const admin = await prisma.adminUser.create({
      data: {
        username,
        passwordHash,
        role: 'admin',
        mustChangePassword: true,
        // Set the passwordChangedAt to now, so we can track expiration
        passwordChangedAt: new Date(),
      }
    });
    console.log('Admin user seeded successfully:', admin.username);

    // Also add to password history so they can never reuse the temporary password
    await prisma.passwordHistory.create({
      data: {
        userId: admin.id,
        passwordHash: passwordHash,
      }
    });
    console.log('Temporary password added to password history log.');
  } else {
    console.log('Admin user already exists');
  }
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
