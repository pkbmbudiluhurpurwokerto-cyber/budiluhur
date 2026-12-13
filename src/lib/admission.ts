import "server-only";
import { prisma } from "./prisma";
import { formatDate } from "./format";

export type AdmissionStatus = {
  period: { id: string; name: string; opensAt: Date; closesAt: Date; isOpen: boolean } | null;
  open: boolean;
  closesAtText: string;
  quotas: { program: string; quota: number; used: number; full: boolean }[];
};

export async function getActivePeriod() {
  return prisma.admissionPeriod.findFirst({
    orderBy: { createdAt: "desc" },
    include: { quotas: true },
  });
}

export async function getAdmissionStatus(): Promise<AdmissionStatus> {
  const period = await getActivePeriod();
  const now = new Date();
  if (!period) {
    return { period: null, open: false, closesAtText: "-", quotas: [] };
  }
  const open = period.isOpen && now >= period.opensAt && now <= period.closesAt;

  const counts = await prisma.applicant.groupBy({
    by: ["program"],
    where: {
      periodId: period.id,
      status: { notIn: ["draft", "withdrawn", "rejected"] },
    },
    _count: { _all: true },
  });

  const used = new Map<string, number>();
  for (const row of counts) {
    if (row.program) used.set(row.program, row._count._all);
  }

  return {
    period: {
      id: period.id,
      name: period.name,
      opensAt: period.opensAt,
      closesAt: period.closesAt,
      isOpen: period.isOpen,
    },
    open,
    closesAtText: formatDate(period.closesAt),
    quotas: period.quotas.map((q) => {
      const count = used.get(q.program) ?? 0;
      return { program: q.program, quota: q.quota, used: count, full: count >= q.quota };
    }),
  };
}
