import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { isStaff } from "@/lib/roles";
import { parseFpd } from "@/lib/fpd";
import { STATUSES, statusLabel } from "@/lib/status";
import { formatDate } from "@/lib/format";

export const dynamic = "force-dynamic";

function csvCell(value: unknown): string {
  const str = String(value ?? "").replace(/\r?\n/g, " ");
  if (/[",;\n]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export async function GET(request: Request) {
  const user = await getCurrentUser();
  if (!user || !isStaff(user.role)) {
    return new Response("Tidak punya akses.", { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const status = searchParams.get("status") ?? "";

  const applicants = await prisma.applicant.findMany({
    where:
      status && STATUSES.includes(status as (typeof STATUSES)[number])
        ? { status }
        : { status: { not: "draft" } },
    include: { period: true },
    orderBy: { updatedAt: "desc" },
  });

  const headers = [
    "No Pendaftaran",
    "Status",
    "Periode",
    "Program",
    "Tingkat",
    "Asrama",
    "Ukuran Seragam",
    "Nama Lengkap",
    "Jenis Kelamin",
    "NISN",
    "NIK",
    "Tempat Lahir",
    "Tanggal Lahir",
    "No Reg Akta Lahir",
    "Agama",
    "Berkebutuhan Khusus",
    "Sekolah Asal",
    "NPSN Sekolah Asal",
    "No Seri Ijazah",
    "No Seri SKHUN",
    "No Ujian Nasional",
    "Alamat Jalan",
    "Dusun",
    "RT",
    "RW",
    "Kelurahan/Desa",
    "Kode Pos",
    "Kecamatan",
    "Kabupaten/Kota",
    "Provinsi",
    "Jenis Tinggal",
    "Alat Transportasi",
    "Telp Rumah",
    "No HP/WA",
    "Email",
    "Lintang",
    "Bujur",
    "No KKS",
    "Penerima KPS/PKH",
    "No KPS/PKH",
    "Layak PIP",
    "Alasan Layak PIP",
    "Penerima KIP",
    "No KIP",
    "Nama di KIP",
    "Alasan Menolak KIP",
    "Nama Ayah",
    "Tahun Lahir Ayah",
    "Kebutuhan Khusus Ayah",
    "Pekerjaan Ayah",
    "Pendidikan Ayah",
    "Penghasilan Ayah",
    "Nama Ibu",
    "Tahun Lahir Ibu",
    "Kebutuhan Khusus Ibu",
    "Pekerjaan Ibu",
    "Pendidikan Ibu",
    "Penghasilan Ibu",
    "Nama Wali",
    "Tahun Lahir Wali",
    "Pekerjaan Wali",
    "Pendidikan Wali",
    "Penghasilan Wali",
    "Tinggi Badan (cm)",
    "Berat Badan (kg)",
    "Jarak ke Sekolah",
    "Jarak (km)",
    "Waktu Tempuh",
    "Waktu (menit)",
    "Jumlah Saudara Kandung",
    "Prestasi",
    "Beasiswa",
    "Pernyataan Kebenaran Data",
  ];

  const rows = applicants.map((a) => {
    const f = parseFpd(a.fpdData);
    const achievements = f.achievements
      .filter((x) => x.name || x.type)
      .map((x) => `${x.type} (${x.level}): ${x.name} [${x.year} - ${x.organizer}]`)
      .join(" | ");
    const scholarships = f.scholarships
      .filter((x) => x.type || x.source)
      .map((x) => `${x.type}: ${x.source} (${x.startYear}-${x.endYear})`)
      .join(" | ");

    return [
      a.registrationNo ?? "Draf",
      statusLabel(a.status),
      a.period?.name ?? "",
      a.program ?? "",
      f.tingkat,
      a.boarding ? "Asrama" : "Non-asrama",
      a.uniformSize ?? "",
      a.fullName ?? "",
      a.gender === "P" ? "Perempuan" : a.gender === "L" ? "Laki-laki" : "",
      a.nisn ?? "",
      a.nik ?? "",
      a.birthPlace ?? "",
      formatDate(a.birthDate),
      f.aktaRegNo,
      f.religion,
      a.specialNeeds ?? "",
      a.previousSchool ?? "",
      f.previousSchoolNpsn,
      f.ijazahNo,
      f.skhunNo,
      f.unNo,
      a.address ?? "",
      f.dusun,
      f.rt,
      f.rw,
      f.village,
      f.postalCode,
      f.district,
      f.city,
      f.province,
      f.livingType,
      f.transport,
      f.homePhone,
      a.waNumber ?? "",
      a.email ?? "",
      f.latitude,
      f.longitude,
      f.kksNo,
      f.isKpsRecipient,
      f.kpsNo,
      f.isPipEligible,
      f.pipReason,
      f.isKipRecipient,
      f.kipNo,
      f.kipName,
      f.kipRejectReason,
      a.fatherName ?? "",
      f.fatherBirthYear,
      f.fatherSpecialNeeds,
      f.fatherJob,
      f.fatherEducation,
      f.fatherIncome,
      a.motherName ?? "",
      f.motherBirthYear,
      f.motherSpecialNeeds,
      f.motherJob,
      f.motherEducation,
      f.motherIncome,
      a.guardianName ?? "",
      f.guardianBirthYear,
      f.guardianJob,
      f.guardianEducation,
      f.guardianIncome,
      f.heightCm,
      f.weightKg,
      f.distanceType === "lebih_1km" ? "Lebih dari 1 km" : "Kurang dari 1 km",
      f.distanceKm,
      f.travelTimeType === "lebih_60m" ? "Lebih dari 60 menit" : "Kurang dari 60 menit",
      f.travelTimeMin,
      f.siblingsCount,
      achievements,
      scholarships,
      f.dataTruthConfirmed ? "Ya" : "Belum",
    ]
      .map(csvCell)
      .join(",");
  });

  const csv = "\uFEFF" + [headers.map(csvCell).join(","), ...rows].join("\r\n");
  const dateTag = new Date().toISOString().slice(0, 10);

  return new Response(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="dapodik-fpd-budiluhur-${dateTag}.csv"`,
      "Cache-Control": "private, no-store",
    },
  });
}
