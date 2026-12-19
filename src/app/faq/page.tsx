import type { Metadata } from "next";
import { faqs } from "@/content/site";

export const metadata: Metadata = { title: "FAQ" };

export default function FaqPage() {
  return (
    <>
      <section className="portal-head">
        <div className="wrap">
          <p className="eyebrow">Pertanyaan umum</p>
          <h1>Pertanyaan yang sering diajukan</h1>
        </div>
      </section>
      <section className="section" style={{ paddingTop: 32 }}>
        <div className="wrap" style={{ maxWidth: 840, marginLeft: "auto", marginRight: "auto" }}>
          {faqs.map((item) => (
            <details className="faq" key={item.q}>
              <summary>{item.q}</summary>
              <p>{item.a}</p>
            </details>
          ))}
        </div>
      </section>
    </>
  );
}
