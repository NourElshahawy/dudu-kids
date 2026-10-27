import DuduFigure from "@/components/DuduFigure/DuduFigure.jsx";
import "./AuthCard.css";

/** The soft card around the login and register forms */
export default function AuthCard({ title, text, balloon, footer, children }) {
  return (
    <main className="inner-page">
      <div className="page-container">
        <section className="auth-card" aria-labelledby="auth-card-title">
          <DuduFigure balloon={balloon} className="auth-card-dudu" />
          <h1 id="auth-card-title" className="auth-card-title">{title}</h1>
          {text && <p className="auth-card-text">{text}</p>}
          {children}
          {footer && <div className="auth-card-footer">{footer}</div>}
        </section>
      </div>
    </main>
  );
}
