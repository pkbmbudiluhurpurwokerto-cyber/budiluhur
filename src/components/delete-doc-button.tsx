"use client";

import { useState } from "react";
import { deleteDocument } from "@/app/actions/ppdb";

export function DeleteDocButton({
  id,
  label,
}: {
  id: string;
  label: string;
}) {
  const [confirming, setConfirming] = useState(false);

  if (confirming) {
    return (
      <form action={deleteDocument} className="row" style={{ gap: 6 }}>
        <input type="hidden" name="id" value={id} />
        <button className="btn btn-danger btn-sm" type="submit">
          Ya, Hapus
        </button>
        <button
          className="btn btn-ghost btn-sm"
          type="button"
          onClick={() => setConfirming(false)}
        >
          Batal
        </button>
      </form>
    );
  }

  return (
    <button
      type="button"
      className="btn btn-danger btn-sm"
      aria-label={`Hapus ${label}`}
      onClick={() => setConfirming(true)}
    >
      Hapus
    </button>
  );
}
