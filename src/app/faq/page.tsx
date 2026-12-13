import type { Metadata } from "next";
import { faqs } from "@/content/site";

export const metadata: Metadata = { title: "FAQ" };

export default function FaqPage() {
  return (
    <>
      <section className="portal-head">
        <div className="wrap wrap-narrow">
          <p className="eyebrow">Pertanyaan umum</p>
          <h1>Pertanyaan yang sering diajukan</h1>
        </div>
      </section>
      <section className="section">
        <div className="wrap wrap-narrow">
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
