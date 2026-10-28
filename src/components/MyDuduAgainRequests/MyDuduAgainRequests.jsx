import { Link } from "react-router-dom";
import { useLanguage } from "@/context/LanguageContext.jsx";
import { listMyRequests } from "@/services/duduAgain.js";
import useAsync from "@/hooks/useAsync.js";
import "./MyDuduAgainRequests.css";

// TODO: real points once the shop adds them after receiving the clothes (always 0 until then)
const POINTS = 0;

/** "طلبات دودو تاني" and the mom's points on the account page */
export default function MyDuduAgainRequests({ user }) {
  const { t, tn, formatDate, formatNumber } = useLanguage();
  const requests = useAsync(() => listMyRequests(user), [user.id]);
  const list = requests.data ?? [];

  return (
    <section className="my-requests" aria-labelledby="my-requests-title">
      <h2 id="my-requests-title" className="my-requests-title">{t("duduAgain.mine.title")}</h2>
      <p className="my-requests-points">
        <strong>{t("duduAgain.mine.points", { points: formatNumber(POINTS) })}</strong>
        <span className="my-requests-points-note">{t("duduAgain.mine.pointsNote")}</span>
      </p>
      {list.length > 0 ? (
        <ul className="my-requests-list">
          {list.map((request) => (
            <li key={request.id} className="my-requests-item">
              <span className="my-requests-number" dir="ltr">{request.number}</span>
              <span className="my-requests-meta">
                <bdi>{formatDate(request.createdAt)}</bdi> · <bdi>{tn("plural.pieces", request.items.length)}</bdi>
              </span>
              <span className="my-requests-status">{t(`duduAgain.status.${request.status}`)}</span>
            </li>
          ))}
        </ul>
      ) : (
        !requests.loading && <p className="my-requests-empty">{t("duduAgain.mine.empty")}</p>
      )}
      <Link to="/dudu-again#dudu-again-request" className="button button-secondary my-requests-link">{t("duduAgain.mine.new")}</Link>
    </section>
  );
}
