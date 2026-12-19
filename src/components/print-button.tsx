"use client";

export function PrintButton({ label = "Cetak / Simpan PDF" }: { label?: string }) {
  return (
    <button
      type="button"
      className="btn btn-accent"
      onClick={() => window.print()}
    >
      {label}
    </button>
  );
}
