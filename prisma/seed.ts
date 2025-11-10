import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  // --- USERS ---
  const password = await bcrypt.hash("admin123", 10);

  const admin = await prisma.user.create({
    data: {
      name: "Alice Admin",
      email: "admin@example.com",
      password,
      role: "ADMIN",
      department: "Management",
    },
  });

  const hr = await prisma.user.create({
    data: {
      name: "Henry HR",
      email: "hr@example.com",
      password,
      role: "HR",
      department: "Human Resources",
    },
  });

  const empUser = await prisma.user.create({
    data: {
      name: "Eve Employee",
      email: "eve@example.com",
      password,
      role: "EMPLOYEE",
      department: "Engineering",
    },
  });

  console.log("✅ Users seeded:", { admin, hr, empUser });

  // --- EMPLOYEES ---
  const emp1 = await prisma.employee.create({
    data: {
      employeeId: "EMP001",
      name: "John Smith",
      email: "john@company.com",
      age: 28,
      role: "Engineer",
      dateOfJoining: new Date("2022-05-10"),
    },
  });

  const emp2 = await prisma.employee.create({
    data: {
      employeeId: "EMP002",
      name: "Sarah Johnson",
      email: "sarah@company.com",
      age: 31,
      role: "Designer",
      dateOfJoining: new Date("2021-03-14"),
    },
  });

  console.log("✅ Employees seeded:", { emp1, emp2 });

  // --- ASSETS ---
  const asset1 = await prisma.asset.create({
    data: {
      name: "Dell XPS 13",
      type: "Laptop",
      serialNumber: "SN123456",
      model: "2022",
      condition: "Excellent",
      purchaseDate: new Date("2023-06-01"),
    },
  });

  const asset2 = await prisma.asset.create({
    data: {
      name: "iPhone 14",
      type: "Phone",
      serialNumber: "SN654321",
      condition: "New",
      purchaseDate: new Date("2024-01-15"),
    },
  });

  console.log("✅ Assets seeded:", { asset1, asset2 });
}

main()
  .catch((e) => {
    console.error("❌ Seeding failed:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
