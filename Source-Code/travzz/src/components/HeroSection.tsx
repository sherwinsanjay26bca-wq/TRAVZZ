import Link from "next/link";

export default function HeroSection() {
  return (
    <section className="hero">
      <div>
        <p className="eyebrow">Engineered for South India</p>
        <h1>Industrial containers.<br/><span>Built around your operation.</span></h1>
        <p className="hero-copy">ISO units, modular sites and fitted storage—configured, inspected and dispatched from our Coimbatore and Chennai yards.</p>
        <div className="hero-actions">
          <Link href="#catalog" className="btn amber">Browse units</Link>
          <Link href="/configure" className="btn secondary">Open configurator</Link>
        </div>
      </div>
      <div className="metric-grid" aria-label="Key capabilities">
        <article><strong>CSC</strong><span>ISO-certified units</span></article>
        <article><strong>2 YARDS</strong><span>Pan-South India dispatch</span></article>
        <article><strong>4 FIT-OUTS</strong><span>Custom fabrication</span></article>
      </div>
    </section>
  );
}
