import SiteHeader from "./SiteHeader";

export default function LegalPage({
  title,
  updated,
  intro,
  children,
}: {
  title: string;
  updated?: string;
  intro?: string;
  children: React.ReactNode;
}) {
  return (
    <>
      <SiteHeader />
      <main className="wrap legal">
        <h1>{title}</h1>
        {updated && <p className="updated">Last updated {updated}</p>}
        {intro && <p className="intro">{intro}</p>}
        {children}
      </main>
    </>
  );
}

export function LegalSection({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section>
      <h2>{title}</h2>
      {children}
    </section>
  );
}
