"use client";

import { useState } from "react";
import { StatusForm } from "@/components/status-form";

export type VerifierDoc = {
  id: string;
  kindLabel: string;
  originalName: string;
  mimeType: string;
  sizeText: string;
  uploadedAtText: string;
};

export function AdminDocVerifier({
  applicantId,
  applicantName,
  registrationNo,
  program,
  boarding,
  currentStatus,
  canManage,
  documents,
}: {
  applicantId: string;
  applicantName: string;
  registrationNo: string;
  program: string;
  boarding: boolean;
  currentStatus: string;
  canManage: boolean;
  documents: VerifierDoc[];
}) {
  const [activeDoc, setActiveDoc] = useState<VerifierDoc | null>(null);

  return (
    <>
      <article className="card">
        <div className="spread" style={{ marginBottom: 12 }}>
          <h2 style={{ margin: 0 }}>Berkas Pendaftaran</h2>
          <span className="tiny muted tabular">
            {documents.length} berkas
          </span>
        </div>

        {documents.length === 0 ? (
          <div className="empty-box">
            <p className="small muted" style={{ margin: 0 }}>
              Pendaftar belum mengunggah berkas persyaratan.
            </p>
          </div>
        ) : (
          <div>
            {documents.map((doc) => (
              <div className="doc-row" key={doc.id}>
                <div>
                  <strong className="small">{doc.kindLabel}</strong>
                  <div className="tiny muted">
                    {doc.originalName} · {doc.sizeText} · {doc.uploadedAtText}
                  </div>
                </div>
                <div className="row" style={{ gap: 8 }}>
                  <button
                    type="button"
                    className="btn btn-sm"
                    onClick={() => setActiveDoc(doc)}
                  >
                    Pratinjau &amp; Verifikasi
                  </button>
                  <a
                    className="btn btn-ghost btn-sm"
                    href={`/api/dokumen/${doc.id}`}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Tab Baru ↗
                  </a>
                </div>
              </div>
            ))}
          </div>
        )}
      </article>

      {/* Split-Screen Verification Modal (Left: Document Preview | Right: Status Form) */}
      {activeDoc ? (
        <div
          className="split-modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label={`Verifikasi berkas ${activeDoc.kindLabel}`}
        >
          <div className="split-modal">
            <div className="split-modal-head">
              <div>
                <strong>{activeDoc.kindLabel}</strong>
                <span className="tiny muted" style={{ marginLeft: 10 }}>
                  {activeDoc.originalName} ({activeDoc.sizeText})
                </span>
              </div>
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                onClick={() => setActiveDoc(null)}
              >
                ✕ Tutup
              </button>
            </div>

            <div className="split-modal-body">
              <div className="split-modal-preview">
                {activeDoc.mimeType.startsWith("image/") ? (
                  /* eslint-disable-next-line @next/next/no-img-element */
                  <img
                    src={`/api/dokumen/${activeDoc.id}`}
                    alt={activeDoc.kindLabel}
                  />
                ) : (
                  <iframe
                    src={`/api/dokumen/${activeDoc.id}`}
                    title={activeDoc.kindLabel}
                  />
                )}
              </div>

              <div className="split-modal-inspector">
                <div className="card card-soft" style={{ padding: 16 }}>
                  <div className="tiny muted">Ringkasan Pendaftar</div>
                  <strong style={{ display: "block", fontSize: "1rem", marginTop: 2 }}>
                    {applicantName}
                  </strong>
                  <div className="tiny muted tabular" style={{ marginTop: 4 }}>
                    {registrationNo} · {program} ·{" "}
                    {boarding ? "Asrama" : "Non-Asrama"}
                  </div>
                </div>

                {documents.length > 1 ? (
                  <div className="field">
                    <label>Pindah berkas lain</label>
                    <div className="row" style={{ gap: 6 }}>
                      {documents.map((d) => (
                        <button
                          key={d.id}
                          type="button"
                          className={`admin-chip ${
                            d.id === activeDoc.id ? "is-active" : ""
                          }`}
                          onClick={() => setActiveDoc(d)}
                        >
                          {d.kindLabel}
                        </button>
                      ))}
                    </div>
                  </div>
                ) : null}

                <StatusForm
                  applicantId={applicantId}
                  currentStatus={currentStatus}
                  canManage={canManage}
                />
              </div>
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}
