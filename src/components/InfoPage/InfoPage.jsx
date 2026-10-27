import DuduFigure from "@/components/DuduFigure/DuduFigure.jsx";
import "./InfoPage.css";

/**
 * Layout for the help & info pages: a soft header with Dudu, then the content.
 * <InfoPage title="..." intro="..." balloon="mint">sections</InfoPage>
 */
export default function InfoPage({ title, intro, balloon = "lavender", children }) {
  return (
    <main className="inner-page">
      <div className="page-container info-page">
        <header className="info-page-header" data-tint={balloon}>
          <div className="info-page-heading">
            <h1 className="info-page-title">{title}</h1>
            {intro && <p className="info-page-intro">{intro}</p>}
          </div>
          <DuduFigure balloon={balloon} className="info-page-dudu" />
        </header>
        <div className="info-page-content">{children}</div>
      </div>
    </main>
  );
}

/** A white card section inside an info page */
export function InfoSection({ title, children, id }) {
  return (
    <section className="info-section" aria-labelledby={id}>
      {title && <h2 id={id} className="info-section-title">{title}</h2>}
      {children}
    </section>
  );
}
