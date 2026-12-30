import type { Metadata } from "next";
import Link from "next/link";
import { QuoteProvider } from "@/lib/quote-store";
import "./globals.css";

export const metadata: Metadata = {
  title: { default:"NestBox Containers", template:"%s | NestBox Containers" },
  description:"Industrial shipping containers, modular units and fitted storage from Coimbatore and Chennai.",
  openGraph:{title:"NestBox Containers",description:"Purpose-built container units for South India.",type:"website"},
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en">
      <body>
        <QuoteProvider>
          <header className="site-header">
            <Link href="/" className="brand" aria-label="NestBox Containers home">
              <span className="brand-mark" aria-hidden="true">N</span>
              <span><strong>NESTBOX</strong><small>CONTAINERS</small></span>
            </Link>
            <nav aria-label="Main navigation">
              <Link href="/#catalog">Catalog</Link>
              <Link href="/configure">Configure</Link>
              <Link href="/depots">Yards</Link>
              <Link href="/admin/quotes">Admin</Link>
            </nav>
            <Link href="/quote" className="quote-badge" aria-label="Open quote">
              Quote <span>Draft</span>
            </Link>
          </header>
          <main>{children}</main>
          <footer>
            <div>
              <strong>NESTBOX CONTAINERS</strong>
              <p>Purpose-built container solutions across South India.</p>
            </div>
            <div><small>Yards</small><p>Coimbatore · Chennai</p></div>
            <div><small>Dispatch</small><p>Monday–Saturday, 8:30–18:00</p></div>
          </footer>
        </QuoteProvider>
      </body>
    </html>
  );
}
