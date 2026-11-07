// DEV ONLY — loaded only when import.meta.env.DEV is true (see DressDuduPage), never in the production build.
// Tune each product's dressAnchor by hand, then copy the code into src/data/product-overrides.js.
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import "./AnchorEditor.css";

const round = (value) => Math.round(value * 10) / 10;
const points = (list) => `[${list.map(([x, y]) => `[${round(x)}, ${round(y)}]`).join(", ")}]`;
function anchorCode(product, anchor) {
  const paws = [anchor.hands && `hands: ${points(anchor.hands)}`, anchor.feet && `feet: ${points(anchor.feet)}`].filter(Boolean);
  const pawCode = paws.length ? `,\n  ${paws.join(", ")}` : "";
  return `// ${product.id}\ndressAnchor: { slot: "${anchor.slot}", x: ${round(anchor.x)}, y: ${round(anchor.y)}, width: ${round(anchor.width)}, rotate: ${round(anchor.rotate ?? 0)}${pawCode} },`;
}

/** A paw point (hand or foot) inside a piece's box: drag it to move where the paw peeks out */
function PawPoint({ kind, index, point, boxRef, onMove }) {
  const handlePointerDown = (event) => {
    event.preventDefault();
    event.stopPropagation(); // don't move the whole piece
    const box = boxRef.current.getBoundingClientRect();
    const start = { x: event.clientX, y: event.clientY, point };
    const move = (moveEvent) =>
      onMove([
        start.point[0] + ((moveEvent.clientX - start.x) / box.width) * 100,
        start.point[1] + ((moveEvent.clientY - start.y) / box.height) * 100,
      ]);
    const stop = () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", stop);
    };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", stop);
  };

  return (
    <span
      className={`anchor-paw anchor-paw-${kind}`}
      style={{ left: `${point[0]}%`, top: `${point[1]}%` }}
      title={`${kind} ${index + 1}`}
      onPointerDown={handlePointerDown}
    />
  );
}

/** Box over a worn piece: drag it to move the piece */
function PieceHandle({ product, anchor, canvasRef, selected, onSelect, onChange }) {
  const [aspect, setAspect] = useState(1); // height / width of the photo
  const boxRef = useRef(null);
  const movePaw = (kind, index) => (point) =>
    onChange({ ...anchor, [kind]: anchor[kind].map((current, i) => (i === index ? point : current)) });

  useEffect(() => {
    const image = canvasRef.current?.querySelector(`[data-piece-id="${product.id}"]`);
    if (!image) return;
    const measure = () => image.naturalWidth && setAspect(image.naturalHeight / image.naturalWidth);
    measure();
    image.addEventListener("load", measure);
    return () => image.removeEventListener("load", measure);
  }, [product.id, canvasRef]);

  const handlePointerDown = (event) => {
    event.preventDefault();
    onSelect();
    const canvas = canvasRef.current.getBoundingClientRect();
    const start = { x: event.clientX, y: event.clientY, anchor };
    const move = (moveEvent) =>
      onChange({
        ...start.anchor,
        x: start.anchor.x + ((moveEvent.clientX - start.x) / canvas.width) * 100,
        y: start.anchor.y + ((moveEvent.clientY - start.y) / canvas.height) * 100,
      });
    const stop = () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", stop);
    };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", stop);
  };

  // height in % of the canvas height (the canvas is 830 x 1085)
  const heightPercent = anchor.width * (830 / 1085) * aspect;

  return (
    <div
      ref={boxRef}
      className={`anchor-handle ${selected ? "anchor-handle-selected" : ""}`}
      style={{ left: `${anchor.x}%`, top: `${anchor.y}%`, width: `${anchor.width}%`, height: `${heightPercent}%`, rotate: `${anchor.rotate ?? 0}deg` }}
      onPointerDown={handlePointerDown}
    >
      <span className="anchor-handle-label">{product.id}</span>
      {selected &&
        ["hands", "feet"].flatMap((kind) =>
          (anchor[kind] ?? []).map((point, index) => (
            <PawPoint key={`${kind}-${index}`} kind={kind} index={index} point={point} boxRef={boxRef} onMove={movePaw(kind, index)} />
          ))
        )}
    </div>
  );
}

export default function AnchorEditor({ pieces, anchorOf, onChange, canvasRef, panelTarget }) {
  const [selectedId, setSelectedId] = useState(null);
  const [copied, setCopied] = useState(false);
  const selected = pieces.find((product) => product.id === selectedId) ?? pieces[0];

  const nudge = (product, changes) => {
    const anchor = anchorOf(product);
    onChange(product.id, { ...anchor, ...changes(anchor) });
  };

  // arrows move (Shift = 5×), + / − width, [ / ] rotate — for the selected piece
  useEffect(() => {
    if (!selected) return;
    const handleKey = (event) => {
      if (event.target.closest?.("input, textarea, select")) return;
      const step = event.shiftKey ? 2.5 : 0.5;
      const keys = {
        ArrowLeft: (a) => ({ x: a.x - step }),
        ArrowRight: (a) => ({ x: a.x + step }),
        ArrowUp: (a) => ({ y: a.y - step }),
        ArrowDown: (a) => ({ y: a.y + step }),
        "+": (a) => ({ width: a.width + 1 }),
        "=": (a) => ({ width: a.width + 1 }),
        "-": (a) => ({ width: Math.max(5, a.width - 1) }),
        "[": (a) => ({ rotate: (a.rotate ?? 0) - 1 }),
        "]": (a) => ({ rotate: (a.rotate ?? 0) + 1 }),
      };
      if (!keys[event.key]) return;
      event.preventDefault();
      nudge(selected, keys[event.key]);
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  });

  const code = pieces.map((product) => anchorCode(product, anchorOf(product))).join("\n\n");
  const copy = async () => {
    await navigator.clipboard?.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  const panel = (
    <aside className="anchor-panel" dir="ltr" aria-label="Anchor editor (dev only)">
      <p className="anchor-panel-title">dressAnchor editor · DEV only</p>
      <p className="anchor-panel-help">Drag a piece · arrows move (Shift ×5) · + / − width · [ ] rotate · drag the pink (hands) / blue (feet) dots to move the paws</p>
      {pieces.length === 0 && <p className="anchor-panel-help">Put some clothes on Dudu first.</p>}
      {pieces.map((product) => (
        <div key={product.id} className={`anchor-panel-piece ${product.id === selected?.id ? "anchor-panel-piece-selected" : ""}`}>
          <button type="button" className="anchor-panel-select" onClick={() => setSelectedId(product.id)}>
            {product.id}
          </button>
          <div className="anchor-panel-buttons">
            <button type="button" onClick={() => nudge(product, (a) => ({ width: Math.max(5, a.width - 1) }))}>W −</button>
            <button type="button" onClick={() => nudge(product, (a) => ({ width: a.width + 1 }))}>W +</button>
            <button type="button" onClick={() => nudge(product, (a) => ({ rotate: (a.rotate ?? 0) - 1 }))}>⟲</button>
            <button type="button" onClick={() => nudge(product, (a) => ({ rotate: (a.rotate ?? 0) + 1 }))}>⟳</button>
          </div>
        </div>
      ))}
      <pre className="anchor-panel-code">{code}</pre>
      <button type="button" className="anchor-panel-copy" onClick={copy} disabled={!pieces.length}>
        {copied ? "Copied ✓" : "Copy code"}
      </button>
    </aside>
  );

  return (
    <>
      {pieces.map((product) => (
        <PieceHandle
          key={product.id}
          product={product}
          anchor={anchorOf(product)}
          canvasRef={canvasRef}
          selected={product.id === selected?.id}
          onSelect={() => setSelectedId(product.id)}
          onChange={(anchor) => onChange(product.id, anchor)}
        />
      ))}
      {panelTarget && createPortal(panel, panelTarget)}
    </>
  );
}
