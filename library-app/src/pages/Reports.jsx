import { late } from "../utils/date.js";
import Table from "../components/Table.jsx";

import { downloadCsv } from "../utils/files.js";
import { t } from "../utils/i18n.js";

export default function Reports({ lib }) {
  const { member, books, users, loans, fee } = lib;
  const exportCsv = () => downloadCsv("library-loans.csv", [["Loan", "Book", "Member", "Loaned", "Due", "Returned", "Fee", "Paid"],
    ...loans.map((l) => [l.id, lib.title(l.bookId), lib.name(l.userId), l.out, l.due, l.returned, lib.fee(l).toFixed(2), l.paid ? "Yes" : "No"])]);
  return (<>
      <div className="exports no-print"><button className="btn" onClick={exportCsv}>{t("Export Excel (CSV)")}</button><button className="btn ghost" onClick={() => window.print()}>{t("Save as PDF")}</button></div>
    <section className="card"><h2>{t("Late fees by member")}</h2>
      <Table head={["Member", "Loans", "Late returns", "Total fees", "Unpaid"]} rows={users.map((u) => {
        const mine = loans.filter((l) => l.userId === u.id);
        return [u.name, mine.length, mine.filter((l) => late(l)).length, "$" + mine.reduce((t, l) => t + fee(l), 0).toFixed(2), "$" + mine.reduce((t, l) => t + (l.paid ? 0 : fee(l)), 0).toFixed(2)];
      })} />
    </section>
    <section className="card"><h2>{t("Most borrowed books")}</h2>
      <Table head={["Book", "Times borrowed"]} rows={books.map((b) => [b.title, loans.filter((l) => l.bookId === b.id).length]).sort((a, b) => b[1] - a[1])} />
    </section>
  </>);
}
