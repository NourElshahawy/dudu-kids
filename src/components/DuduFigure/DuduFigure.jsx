import "./DuduFigure.css";

/**
 * Dudu floating with one balloon (or jumping happily when balloon is null).
 * Size it from outside with the --figure-width custom property.
 */
export default function DuduFigure({ balloon = "lavender", alt = "", className = "" }) {
  return (
    <div className={`dudu-figure ${className}`}>
      {balloon ? (
        <>
          <img src={`/mascot/balloon-${balloon}.webp`} alt="" className="dudu-figure-balloon" />
          <img src="/mascot/fly-400.webp" alt={alt} className="dudu-figure-body" />
        </>
      ) : (
        <img src="/mascot/jump-400.webp" alt={alt} className="dudu-figure-body" />
      )}
    </div>
  );
}
