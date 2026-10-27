import DuduFigure from "@/components/DuduFigure/DuduFigure.jsx";
import "./DuduMessage.css";

/**
 * Dudu + a short message. Used for loading, empty, error, coming-soon and 404 states.
 * <DuduMessage title="..." text="..." balloon="mint">{actions}</DuduMessage>
 * balloon: colour of the single balloon Dudu holds (null = Dudu jumping, no balloon)
 * headingLevel: 1 when the message is the whole page, 2 when it sits inside a page
 */
export default function DuduMessage({ title, text, balloon = "lavender", imageAlt = "", compact = false, headingLevel = 2, children }) {
  const Heading = `h${headingLevel}`;

  return (
    <div className={`dudu-message ${compact ? "dudu-message-compact" : ""}`}>
      <DuduFigure balloon={balloon} alt={imageAlt} />

      {title && <Heading className="dudu-message-title">{title}</Heading>}
      {text && <p className="dudu-message-text">{text}</p>}
      {children && <div className="dudu-message-actions">{children}</div>}
    </div>
  );
}
