import { useLanguage } from "@/context/LanguageContext.jsx";
import { useChildName, useChildProfiles } from "@/context/ChildProfilesContext.jsx";
import { getSizes } from "@/services/catalog.js";
import { getProducts } from "@/services/products.js";
import useAsync from "@/hooks/useAsync.js";
import { growthPlan } from "@/utils/growth.js";
import { isSizeInStock } from "@/utils/product.js";
import AsyncContent from "@/components/AsyncContent/AsyncContent.jsx";
import DuduMessage from "@/components/DuduMessage/DuduMessage.jsx";
import ProductGrid from "@/components/ProductGrid/ProductGrid.jsx";
import "./ChildResult.css";

// boy / girl only narrows the suggestions; newborn pieces suit everyone
const CATEGORIES_FOR = { boy: ["newborn", "boys"], girl: ["newborn", "girls"], skip: null };
const MAX_SUGGESTIONS = 8;

/** in-stock pieces in a size, for this child (boy / girl narrows the categories) */
const piecesIn = (products, profile, sizeKey) => {
  const categories = CATEGORIES_FOR[profile.sex];
  return products
    .filter((product) => !categories || categories.includes(product.category))
    .filter((product) => product.sizes.includes(sizeKey) && isSizeInStock(product, sizeKey))
    .slice(0, MAX_SUGGESTIONS);
};

/** "فكّريني لما ينزل" — saved with the profile; nothing is sent yet */
function RestockToggle({ profile, size }) {
  const { t, localize } = useLanguage();
  const { update } = useChildProfiles();

  return (
    <div className="child-restock">
      <label className="child-reminder-switch">
        <input
          type="checkbox"
          role="switch"
          checked={Boolean(profile.restockReminder)}
          onChange={(event) => update(profile.id, { restockReminder: event.target.checked })}
        />
        <span>{t("grow.restock.label", { size: localize(size.label) })}</span>
      </label>
      <p className="child-reminder-soon">{t("grow.restock.soon")}</p>
    </div>
  );
}

/**
 * "جهّزي المقاس الجاي": in-stock pieces in the next size, the + adds that size.
 * Nothing in that size yet → say so, show the closest bigger size that has pieces, and offer a reminder.
 */
function NextSizeProducts({ profile, size, sizes }) {
  const { t, localize } = useLanguage();
  const suggestions = useAsync(async () => {
    const all = await getProducts();
    const next = piecesIn(all, profile, size.key);
    if (next.length) return { size, products: next, fallback: false };
    const bigger = sizes.slice(sizes.findIndex((entry) => entry.key === size.key) + 1);
    for (const candidate of bigger) {
      const products = piecesIn(all, profile, candidate.key);
      if (products.length) return { size: candidate, products, fallback: true };
    }
    return { size: null, products: [], fallback: true };
  }, [profile.sex, size.key]);

  return (
    <AsyncContent state={suggestions}>
      {({ size: shown, products, fallback }) => (
        <>
          {fallback && <p className="child-result-missing">{t("grow.result.noneInSize", { size: localize(size.label) })}</p>}
          {fallback && <RestockToggle profile={profile} size={size} />}
          {shown ? (
            <>
              {fallback && <p className="child-result-fallback">{t("grow.result.biggerInstead", { size: localize(shown.label) })}</p>}
              <ProductGrid products={products} headingLevel={4} quickSize={shown.key} quickSizeLabel={t("grow.result.sizeTag", { size: localize(shown.label) })} />
            </>
          ) : (
            <DuduMessage text={t("grow.result.noProducts")} balloon="mint" compact />
          )}
        </>
      )}
    </AsyncContent>
  );
}

/** "فكّريني لما يقرب يكبر" — the choice is saved, nothing is sent yet (and the page says so) */
function ReminderToggle({ profile }) {
  const { t } = useLanguage();
  const { update } = useChildProfiles();
  const on = Boolean(profile.reminder);

  return (
    <section className="child-reminder" aria-labelledby={`reminder-${profile.id}`}>
      <label className="child-reminder-switch">
        <input
          type="checkbox"
          role="switch"
          checked={on}
          onChange={(event) => update(profile.id, { reminder: event.target.checked ? "whatsapp" : null })}
        />
        <span id={`reminder-${profile.id}`}>{t("grow.reminder.label")}</span>
      </label>
      {on && (
        <div className="child-reminder-channels" role="radiogroup" aria-label={t("grow.reminder.how")}>
          {["whatsapp", "email"].map((channel) => (
            <label key={channel} className="child-reminder-channel">
              <input
                type="radio"
                name={`reminder-channel-${profile.id}`}
                checked={profile.reminder === channel}
                onChange={() => update(profile.id, { reminder: channel })}
              />
              <span>{t(`grow.reminder.${channel}`)}</span>
            </label>
          ))}
        </div>
      )}
      <p className="child-reminder-soon">{t("grow.reminder.soon")}</p>
    </section>
  );
}

/** One child: current size, when the next size starts, a short timeline and pieces in the next size */
export default function ChildResult({ profile, onEdit, onDelete }) {
  const { t, tn, localize, formatMonth } = useLanguage();
  const childName = useChildName();
  const sizes = useAsync(getSizes);
  if (!sizes.data) return null;

  const name = childName(profile);
  const plan = growthPlan(sizes.data, profile);
  const next = plan.timeline[0];
  const sizeLabel = (size) => localize(size.label);

  return (
    <article className="child-result" aria-labelledby={`child-${profile.id}`}>
      <header className="child-result-header">
        <h2 id={`child-${profile.id}`} className="child-result-name">{name}</h2>
        <p className="child-result-badge">
          {t("grow.result.nowSize", { name, size: sizeLabel(plan.current) })}
          {!plan.known && <span className="child-result-badge-note">{t("grow.result.ourGuess")}</span>}
        </p>
      </header>

      {next ? (
        <p className="child-result-next">
          {next.monthsAway < 1
            ? t("grow.result.nextNow", { name, size: sizeLabel(next.size) })
            : t("grow.result.nextOn", { size: sizeLabel(next.size), date: formatMonth(next.date) })}
        </p>
      ) : (
        <p className="child-result-next">{t("grow.result.lastSize", { name })}</p>
      )}

      {plan.measurement && next && (
        <p className="child-result-measure" role="note">
          {t(plan.measurement === "next" ? "grow.result.measureNext" : "grow.result.measureNear", { name, size: sizeLabel(next.size) })}
        </p>
      )}

      {plan.timeline.length > 0 && (
        <ol className="child-timeline" aria-label={t("grow.result.timeline")}>
          <li className="child-timeline-step child-timeline-step-now">
            <span className="child-timeline-dot" aria-hidden="true" />
            <span className="child-timeline-size">{sizeLabel(plan.current)}</span>
            <span className="child-timeline-when">{t("grow.result.now")}</span>
          </li>
          {plan.timeline.map((step) => (
            <li key={step.size.key} className="child-timeline-step">
              <span className="child-timeline-dot" aria-hidden="true" />
              <span className="child-timeline-size">{sizeLabel(step.size)}</span>
              <span className="child-timeline-when">
                {step.monthsAway < 1 ? t("grow.result.now") : formatMonth(step.date)}
              </span>
            </li>
          ))}
        </ol>
      )}

      <p className="child-result-estimate">
        {t("grow.result.estimate", { months: tn("plural.months", Math.floor(plan.age)) })}
      </p>

      {next && (
        <section className="child-result-products" aria-labelledby={`next-${profile.id}`}>
          <h3 id={`next-${profile.id}`} className="child-result-subtitle">
            {t("grow.result.prepare", { size: sizeLabel(next.size) })}
          </h3>
          <NextSizeProducts profile={profile} size={next.size} sizes={sizes.data} />
        </section>
      )}

      <ReminderToggle profile={profile} />

      <div className="child-result-actions">
        <button type="button" className="button button-secondary" onClick={onEdit}>{t("grow.result.edit", { name })}</button>
        <button type="button" className="child-result-delete" onClick={onDelete}>{t("grow.result.delete")}</button>
      </div>
    </article>
  );
}
