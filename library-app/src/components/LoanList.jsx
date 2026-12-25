import { t } from "../utils/i18n.js";
import { iso, late, status, gap } from "../utils/date.js";
import { initials } from "../utils/format.js";
import Badge from "./Badge.jsx";

export default function LoanList({ lib, list }) {
  const { books, loans, left, title, name, fee, canRenew, patchLoan, renew, payment, giveBack } = lib;
  if (!list.length) return <p>No loans here.</p>;
  return (
    <div className="loans">{[...list].reverse().map((l) => {
      const st = status(l);
      const used = Math.min(1, Math.max(0.04, gap(l.out, l.returned || iso()) / (gap(l.out, l.due) || 1)));
      const note = l.returned ? `Returned ${l.returned}` : late(l) ? `${late(l)} days late` : gap(iso(), l.due) ? `${gap(iso(), l.due)} days left` : "Due today";
      return <article className={"loan " + st} key={l.id}>
        <div className="what"><span className={"mini c" + (books.findIndex((x) => x.id === l.bookId) % 4)} aria-hidden="true" />
          <p><b>{title(l.bookId)}</b><small>Loan {l.id}</small></p></div>
        <div className="who"><i>{initials(name(l.userId))}</i><p><b>{name(l.userId)}</b><small>Lent by {name(l.staffId)}</small></p></div>
        <div className="when"><p><span>{l.out}</span><span>{l.due}</span></p><div><i style={{ width: `${used * 100}%` }} /></div><small>{note}{l.renewed && ", renewed once"}</small></div>
        <div className="state"><Badge s={st} /><small>{fee(l) ? `$${fee(l).toFixed(2)} ${payment(l).toLowerCase()}` : "No late fee"}</small></div>
        <div className="acts no-print">
          {!l.returned && <button className="btn small" onClick={() => giveBack(l.id)}>{t("Return")}</button>}
          {canRenew(l) && <button className="btn small ghost" onClick={() => renew(l)}>{t("Renew")}</button>}
          {l.returned && fee(l) > 0 && !l.paid && <button className="btn small ghost" onClick={() => patchLoan(l.id, { paid: true }, "Fee marked as paid")}>{t("Mark paid")}</button>}
        </div>
      </article>;
    })}</div>
  );
}
