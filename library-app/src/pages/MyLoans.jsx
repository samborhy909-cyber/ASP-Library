import { t } from "../utils/i18n.js";
import { status } from "../utils/date.js";
import Table from "../components/Table.jsx";
import Badge from "../components/Badge.jsx";

export default function MyLoans({ lib }) {
  const { session, loans, holds, title, fee, canRenew, renew, cancelHold, payment, match, query, setQuery } = lib;
  const mine = loans.filter((l) => l.userId === session);
  const filteredLoans = [...mine].reverse().filter((l) => match({ ...l, book: title(l.bookId), status: status(l), fee: fee(l), payment: payment(l) }));
  const filteredHolds = holds.filter((h) => h.userId === session && match({ ...h, book: title(h.bookId) }));
  return (<>
    <div className="page-toolbar no-print">
      <input className="search" aria-label="Search my loans" placeholder="Search my loans" value={query} onChange={(e) => setQuery(e.target.value)} />
    </div>
    <section className="card"><h2>{mine.filter((l) => !l.returned).length} books with you now</h2>
    <Table head={["Book", "Loaned", "Due", "Status", "Late fee", "Payment", ""]} rows={filteredLoans.map((l) =>
      [title(l.bookId), l.out, l.due, <Badge s={status(l)} />, "$" + fee(l).toFixed(2), payment(l), canRenew(l) && <button className="btn small" onClick={() => renew(l)}>{t("Renew")}</button>])} />
    <h2>{t("My reservations")}</h2>
    <Table head={["Book", "Reserved on", ""]} rows={filteredHolds.map((h) => [title(h.bookId), h.date, <button className="btn small" onClick={() => cancelHold(h)}>{t("Cancel")}</button>])} />
    </section>
  </>);
}
