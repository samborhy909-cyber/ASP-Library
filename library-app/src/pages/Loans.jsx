import { t } from "../utils/i18n.js";
import { status } from "../utils/date.js";
import { opt } from "../utils/format.js";
import { F } from "../data/fields.js";
import Form from "../components/Form.jsx";
import Table from "../components/Table.jsx";
import LoanList from "../components/LoanList.jsx";

export default function Loans({ lib }) {
  const { filter, setFilter, query, setQuery, member, open, setOpen, pick, users, loans, holds, active, overdue, free, title, name, match, cancelHold, borrow, staff } = lib;
  const borrowed = active.filter((l) => status(l) === "Borrowed");
  const returned = loans.filter((l) => l.returned);
  const shown = loans.filter((l) => filter === "All" || status(l) === filter);
  const filtered = shown.filter((l) => match({ ...l, book: title(l.bookId), who: name(l.userId) }));
  return (<>
    <div className="page-toolbar no-print">
      <button className="btn add" onClick={() => setOpen(!open)}>{open ? "Close form" : "New loan"}</button>
      <input className="search loan-search" aria-label="Search loans" placeholder="Search loans" value={query} onChange={(e) => setQuery(e.target.value)} />
    </div>
    {!open ? null : <div className="no-print">
      {free.length && staff.length ? (
        <Form key={free.map((b) => b.id).join() + lib.pick} action="Borrow book" initial={{ rate: "0.5", ...(free.some((b) => b.id === pick) && { bookId: pick }) }} onSubmit={borrow} fields={[
          F("bookId", "Book", "select", opt(free, (b) => b.title)),
          F("userId", "Borrower", "select", opt(users, (u) => `${u.name} (${u.role})`)),
          F("staffId", "Staff lender", "select", opt(staff, (u) => u.name)),
          F("rate", "Late fee per day ($)", "number")]} />
      ) : <p className="card">Borrowing needs an available book and a staff member.</p>}
    </div>}
    <section className="card loans-print-card">
      <h2 className="print-only">Loans - {filter} ({filtered.length})</h2>
      <div className="loan-filter no-print">
        <div className="pills">{[["All", loans.length], ["Borrowed", borrowed.length], ["Overdue", overdue.length], ["Returned", returned.length]].map(([f, n]) => <button key={f} aria-pressed={f === filter} onClick={() => setFilter(f)}>{f} <b>{n}</b></button>)}</div>
        <button className="btn small" onClick={() => window.print()} disabled={!filtered.length}>Print</button>
      </div>
      <LoanList lib={lib} list={filtered} />
    </section>
    <section className="card no-print"><h2>{t("Reservations")}</h2>
      <Table head={["Book", "Member", "Reserved on", ""]} rows={holds.map((h) => [title(h.bookId), name(h.userId), h.date, <button className="btn small" onClick={() => cancelHold(h)}>{t("Remove")}</button>])} />
    </section>
  </>);
}
