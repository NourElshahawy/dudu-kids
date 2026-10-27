import "./GiftBoxArt.css";

/** The gift box from the home story, built from the same scene pieces. Size it with height or width on .gift-box-art */
export default function GiftBoxArt({ className = "" }) {
  return (
    <span className={`gift-box-art ${className}`} aria-hidden="true">
      <img src="/scene/gift-box-base.svg" alt="" className="gift-box-art-base" />
      <img src="/scene/gift-box-lid.svg" alt="" className="gift-box-art-lid" />
      <img src="/scene/gift-bow-left.svg" alt="" className="gift-box-art-bow-left" />
      <img src="/scene/gift-bow-right.svg" alt="" className="gift-box-art-bow-right" />
      <img src="/scene/gift-bow-knot.svg" alt="" className="gift-box-art-knot" />
    </span>
  );
}
