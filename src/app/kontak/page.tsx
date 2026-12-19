import type { Metadata } from "next";
import { ppdbContacts, school, socialLinks } from "@/content/site";
import { ContactForm } from "@/components/contact-form";

export const metadata: Metadata = { title: "Kontak" };

export default function ContactPage() {
  return (
    <>
      <section className="portal-head">
        <div className="wrap">
          <p className="eyebrow">Kontak</p>
          <h1>Hubungi PKBM Budi Luhur</h1>
        </div>
      </section>
      <section className="section" style={{ paddingTop: 32 }}>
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
              <h3>WhatsApp PPDB</h3>
              {ppdbContacts.map((contact) => (
                <div className="spread" key={contact.wa} style={{ gap: 8, marginBottom: 10 }}>
                  <span className="small">
                    {contact.label}
                    <br />
                    <span className="muted mono">{contact.waDisplay}</span>
                  </span>
                  <a
                    href={`https://wa.me/${contact.wa}`}
                    target="_blank"
                    rel="noopener"
                    className="btn btn-outline btn-sm"
                  >
                    Chat
                  </a>
                </div>
              ))}
            </article>
            <article className="card">
              <h3>Telepon, email &amp; media sosial</h3>
              <p className="muted small">Telepon: {school.phone}</p>
              <p className="muted small">Email: {school.email}</p>
              <p className="muted small" style={{ marginBottom: 0 }}>
                Instagram:{" "}
                <a
                  href={socialLinks.instagram}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {socialLinks.instagramHandle} ↗
                </a>
              </p>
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
