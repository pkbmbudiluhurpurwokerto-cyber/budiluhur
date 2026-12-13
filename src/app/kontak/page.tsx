import type { Metadata } from "next";
import { school } from "@/content/site";
import { ContactForm } from "@/components/contact-form";

export const metadata: Metadata = { title: "Kontak" };

export default function ContactPage() {
  return (
    <>
      <section className="portal-head">
        <div className="wrap wrap-narrow">
          <p className="eyebrow">Kontak</p>
          <h1>Hubungi PKBM Budi Luhur</h1>
        </div>
      </section>
      <section className="section">
        <div className="wrap grid grid-2" style={{ alignItems: "start" }}>
          <div className="stack">
            <article className="card">
              <h3>Alamat</h3>
              <p className="muted small">{school.address}</p>
              <a href={school.mapUrl} target="_blank" rel="noopener" className="btn btn-outline btn-sm">
                Buka peta
              </a>
            </article>
            <article className="card">
              <h3>WhatsApp</h3>
              <p className="muted small">{school.waDisplay}</p>
              <a href={`https://wa.me/${school.wa}`} target="_blank" rel="noopener" className="btn btn-outline btn-sm">
                Chat WhatsApp
              </a>
            </article>
            <article className="card">
              <h3>Email</h3>
              <p className="muted small">{school.email}</p>
            </article>
          </div>
          <article className="card">
            <h2>Kirim pesan</h2>
            <p className="muted small">
              Isi formulir ini. Admin akan membalas lewat email atau WhatsApp pada hari kerja.
            </p>
            <ContactForm />
          </article>
        </div>
      </section>
    </>
  );
}
