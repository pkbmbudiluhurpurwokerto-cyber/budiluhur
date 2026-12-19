"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { formatDateTime } from "@/lib/format";
import { TextMorph } from "@/components/motion-primitives";

export function ApplicantStatusSync({
  status,
  statusLabel,
  note,
  updatedAt,
}: {
  status: string;
  statusLabel: string;
  note?: string | null;
  updatedAt?: Date | null;
}) {
  const router = useRouter();

  useEffect(() => {
    const refresh = () => {
      if (document.visibilityState === "visible") router.refresh();
    };

    const timer = window.setInterval(refresh, 30_000);
    document.addEventListener("visibilitychange", refresh);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", refresh);
    };
  }, [router]);

  return (
    <div className="status-sync-card spring-pop" data-status={status}>
      <div className="status-sync-live"><span /> Sinkron dengan admin</div>
      <strong><TextMorph text={statusLabel} /></strong>
      {note ? <p>{note}</p> : null}
      {updatedAt ? (
        <div className="tiny muted">Pembaruan terakhir: {formatDateTime(updatedAt)}</div>
      ) : null}
    </div>
  );
}
