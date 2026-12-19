import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { requireStaff } from "@/lib/guards";
import { formatDateTime, toWaUrl } from "@/lib/format";
import { canManage, canManageSystem, ROLES } from "@/lib/roles";
import { getAdmissionStatus } from "@/lib/admission";
import { toggleContactHandled } from "@/app/actions/admin";
import { AdminShell } from "@/components/admin-shell";

export const metadata: Metadata = { title: "Pesan Kontak | Admin" };

export default async function AdminMessagesPage({
  searchParams,
}: {
  searchParams: Promise<{ filter?: string }>;
}) {
  const user = await requireStaff();
  if (user.role !== ROLES.SUPER_ADMIN && user.role !== ROLES.ADMIN_TU) {
    redirect("/admin");
  }
  const { filter } = await searchParams;
  const showAll = filter === "semua";

  const [messages, pendingApplicants, unreadCount, admission] = await Promise.all([
    prisma.contactMessage.findMany({
      where: showAll ? {} : { handled: false },
      orderBy: { createdAt: "desc" },
      take: 100,
    }),
    prisma.applicant.count({ where: { status: { in: ["submitted", "in_review"] } } }),
    prisma.contactMessage.count({ where: { handled: false } }),
    getAdmissionStatus(),
  ]);

  const manager = canManage(user.role);

  if (!manager) {
    redirect("/");
  }

  return (
    <AdminShell
      user={user}
      activeTab="pesan"
      title="Pesan Kontak Masuk"
      subtitle="Pertanyaan orang tua & calon siswa dari halaman Kontak website."
      pendingCount={pendingApplicants}
      unreadMessages={unreadCount}
      admissionOpen={admission.open}
      canManage={manager}
      settingsCanManage={canManageSystem(user.role)}
    >
      <div className="stack">
        <div className="admin-chips">
          <a
            href="/admin/pesan"
            className={`admin-chip ${!showAll ? "is-active" : ""}`}
          >
            Belum ditangani ({unreadCount})
          </a>
          <a
            href="/admin/pesan?filter=semua"
            className={`admin-chip ${showAll ? "is-active" : ""}`}
          >
            Semua pesan
          </a>
        </div>

        {messages.length === 0 ? (
          <div className="card empty-box">
            <strong style={{ display: "block", marginBottom: 4 }}>
              {showAll
                ? "Belum ada pesan kontak masuk"
                : "Semua pesan sudah ditangani"}
            </strong>
            <p className="small muted" style={{ margin: 0 }}>
              Pesan dari formulir halaman kontak publik akan muncul di sini.
            </p>
          </div>
        ) : (
          <div className="stack">
            {messages.map((msg) => {
              const waUrl = toWaUrl(msg.phone);
              return (
                <article className="card" key={msg.id}>
                  <div className="spread" style={{ marginBottom: 10 }}>
                    <div>
                      <strong style={{ fontSize: "1.02rem" }}>{msg.name}</strong>
                      <div className="tiny muted">
                        <a href={`mailto:${msg.email}`}>{msg.email}</a>
                        {msg.phone ? ` · ${msg.phone}` : ""} ·{" "}
                        {formatDateTime(msg.createdAt)}
                      </div>
                    </div>
                    <span
                      className={`badge ${msg.handled ? "badge-ok" : "badge-warn"}`}
                    >
                      {msg.handled ? "Sudah ditangani" : "Perlu balasan"}
                    </span>
                  </div>

                  <p
                    style={{
                      margin: "0 0 16px",
                      whiteSpace: "pre-wrap",
                      color: "var(--ink-soft)",
                    }}
                  >
                    {msg.message}
                  </p>

                  <div className="row" style={{ gap: 10 }}>
                    {waUrl ? (
                      <a
                        href={waUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn btn-outline btn-sm"
                      >
                        Balas via WhatsApp ↗
                      </a>
                    ) : null}
                    <a
                      href={`mailto:${msg.email}?subject=${encodeURIComponent("Balasan PKBM Budi Luhur Purwokerto")}`}
                      className="btn btn-ghost btn-sm"
                    >
                      Balas Email ↗
                    </a>
                    {manager ? (
                      <form action={toggleContactHandled}>
                        <input type="hidden" name="id" value={msg.id} />
                        <input
                          type="hidden"
                          name="handled"
                          value={String(msg.handled)}
                        />
                        <button className="btn btn-sm" type="submit">
                          {msg.handled ? "Tandai belum selesai" : "Tandai selesai"}
                        </button>
                      </form>
                    ) : null}
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </AdminShell>
  );
}
