import { PrismaClient } from "@prisma/client";
import { randomBytes, scryptSync } from "node:crypto";

const prisma = new PrismaClient();

function hashPassword(password) {
  const salt = randomBytes(16).toString("hex");
  const hash = scryptSync(password, salt, 64).toString("hex");
  return `scrypt:${salt}:${hash}`;
}

const PROGRAMS = ["PAUD", "TK A", "TK B", "Paket A", "Paket B", "Paket C"];

async function main() {
  const adminEmail = (process.env.ADMIN_EMAIL || "admin@budiluhur.test").toLowerCase();
  const adminPassword = process.env.ADMIN_PASSWORD || "GantiSaya123!";
  const adminName = process.env.ADMIN_NAME || "Admin TU";

  const admin = await prisma.user.upsert({
    where: { email: adminEmail },
    update: {
      name: adminName,
      role: "super_admin",
      passwordHash: hashPassword(adminPassword),
    },
    create: {
      email: adminEmail,
      name: adminName,
      role: "super_admin",
      passwordHash: hashPassword(adminPassword),
    },
  });
  console.log(`Admin siap: ${admin.email}`);

  const panitiaEmail = process.env.PANITIA_PPDB_EMAIL?.trim().toLowerCase();
  const panitiaPassword = process.env.PANITIA_PPDB_PASSWORD;
  const panitiaName = process.env.PANITIA_PPDB_NAME?.trim() || "Panitia PPDB";
  if (panitiaEmail && panitiaPassword) {
    const panitia = await prisma.user.upsert({
      where: { email: panitiaEmail },
      update: { name: panitiaName, role: "panitia_ppdb", passwordHash: hashPassword(panitiaPassword) },
      create: { email: panitiaEmail, name: panitiaName, role: "panitia_ppdb", passwordHash: hashPassword(panitiaPassword) },
    });
    console.log(`Panitia PPDB siap: ${panitia.email}`);
  }

  let period = await prisma.admissionPeriod.findFirst({
    orderBy: { createdAt: "desc" },
  });
  if (!period) {
    const opensAt = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
    const closesAt = new Date(Date.now() + 60 * 24 * 60 * 60 * 1000);
    period = await prisma.admissionPeriod.create({
      data: {
        name: `PPDB ${new Date().getFullYear()}`,
        opensAt,
        closesAt,
        isOpen: true,
      },
    });
    console.log(`Periode dibuat: ${period.name}`);
  }

  for (const program of PROGRAMS) {
    await prisma.admissionQuota.upsert({
      where: { periodId_program: { periodId: period.id, program } },
      update: {},
      create: { periodId: period.id, program, quota: 24 },
    });
  }

  // Data demo fiktif, bukan data siswa nyata. Hanya dibuat bila SEED_DEMO=1.
  const demoEmail = "wali.demo@contoh.test";
  const existingDemo =
    process.env.SEED_DEMO === "1"
      ? await prisma.user.findUnique({ where: { email: demoEmail } })
      : true;
  if (!existingDemo) {
    const demo = await prisma.user.create({
      data: {
        name: "Wali Demo",
        email: demoEmail,
        role: "pendaftar",
        passwordHash: hashPassword("Demo12345!"),
        applicant: {
          create: {
            periodId: period.id,
            registrationNo: `BL-${new Date().getFullYear()}-0001`,
            fullName: "Ahmad Fiktif",
            birthPlace: "Banyumas",
            birthDate: new Date("2015-04-12"),
            gender: "L",
            address: "Jl. Contoh No. 1, Desa Pekaja, Kalibagor, Banyumas",
            waNumber: "081200000001",
            email: demoEmail,
            fatherName: "Bapak Fiktif",
            motherName: "Ibu Fiktif",
            program: "Paket A",
            previousSchool: "SD Contoh",
            boarding: true,
            uniformSize: "M",
            status: "submitted",
            submittedAt: new Date(),
          },
        },
      },
      include: { applicant: true },
    });
    await prisma.statusHistory.create({
      data: {
        applicantId: demo.applicant.id,
        fromStatus: "draft",
        toStatus: "submitted",
        note: "Data demo.",
        changedById: admin.id,
      },
    });
    await prisma.consent.create({
      data: { userId: demo.id, purpose: "ppdb_data", version: "v1" },
    });
    console.log(`Pendaftar demo: ${demoEmail} / Demo12345!`);
  }

  console.log("Seed selesai.");
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
