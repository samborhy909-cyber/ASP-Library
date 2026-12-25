import { t } from "../utils/i18n.js";
import { iso, shift, late } from "../utils/date.js";
import Table from "../components/Table.jsx";
import { ICONS } from "../components/icons.js";

export default function Dashboard({ lib }) {
  const { filter, setFilter, setEditing, books, users, loans, active, overdue, title, go, del } = lib;
  const period = filter === "All" ? "Last month" : filter;
  const from = shift(-{ Today: 0, "Last week": 6, "Last month": 29 }[period]);
  const points = [
    ["Books issued", loans.filter((l) => l.out >= from).length],
    ["Books returned", loans.filter((l) => l.returned >= from).length],
    ["Became overdue", loans.filter((l) => late(l) && l.due >= from && l.due < iso()).length],
    ["Not returned", active.filter((l) => l.out >= from).length]];
  const top = Math.max(4, Math.ceil(Math.max(...points.map((x) => x[1])) / 4) * 4);
  const xy = points.map(([, n], i) => [100 + i * 200, 200 - (n / top) * 170]);
  const line = xy.reduce((d, [x, y], i) => {
    const [px, py] = i ? xy[i - 1] : [0, 200];
    return `${d} C${(px + x) / 2} ${py} ${(px + x) / 2} ${y} ${x} ${y}`;
  }, "M0 200");
  const edit = (p, item) => { go(p); setEditing(item); };
  const drop = del;
  const tools = (p, key, item, used) => <>
    <button className="btn small" onClick={() => edit(p, item)}>{t("Edit")}</button>{" "}
    <button className="btn small" disabled={used} title={used ? "Has loan history" : undefined} onClick={() => drop(key, item.id)}>{t("Delete")}</button>
  </>;
  return (<>
    <div className="kpis">{[
      ["Overdue books", overdue.length, "#f7b500", "Loans", ICONS.Reports],
      ["Total books", books.reduce((t, b) => t + Number(b.total), 0), "#f4515f", "Books", ICONS.Books],
      ["Total members", users.length, "#2fc463", "Students", ICONS.Students],
      ["Active loans", active.length, "#4a86f7", "Loans", ICONS.Loans]].map(([k, n, c, to, d]) =>
      <button className="card kpi" key={k} onClick={() => go(to)}>
        <svg viewBox="0 0 24 24" style={{ background: c }} aria-hidden="true"><path d={d} /></svg>
        <span>{k}<strong>{n}</strong></span>
      </button>)}
    </div>
    <section className="card">
      <div className="head"><h2>{t("Reports")}</h2>
        <div className="tabs">{["Today", "Last week", "Last month"].map((t) => <button key={t} aria-pressed={t === period} onClick={() => setFilter(t)}>{t}</button>)}</div>
      </div>
      <svg key={period} className="area" viewBox="-30 0 830 240" role="img" aria-label={points.map(([k, n]) => `${k}: ${n}`).join(", ")}>
        {[0, 1, 2, 3, 4].map((i) => <g key={i}><line x1="0" x2="800" y1={200 - i * 42.5} y2={200 - i * 42.5} /><text x="-12" y={204 - i * 42.5}>{(top / 4) * i}</text></g>)}
        <path className="fill" d={`${line} L800 200 Z`} />
        <path pathLength="1" className="stroke" d={`${line} L800 190`} />
        {xy.map(([x, y], i) => <g key={i}><circle cx={x} cy={y} r="7" /><text x={x} y={y - 14}>{points[i][1]}</text><text x={x} y="228">{points[i][0]}</text></g>)}
      </svg>
    </section>
    <div className="pair2">
      <section className="card"><h2>{t("New members")}</h2>
        <Table head={["Name", "ID", "Books issued", ""]} rows={users.slice(-5).reverse().map((u) => {
          const n = loans.filter((l) => l.userId === u.id).length;
          return [<span className="who"><i>{u.name.split(" ").map((w) => w[0]).join("").slice(0, 2)}</i>{u.name}</span>, u.id, n,
            tools(u.role === "Staff" ? "Staff" : "Students", "users", u, loans.some((l) => l.userId === u.id || l.staffId === u.id))];
        })} />
        <button className="btn small all" onClick={() => go("Students")}>{t("List all")}</button>
      </section>
      <section className="card"><h2>{t("New books")}</h2>
        <Table head={["Title", "ID", "Total", "Issue date", "Due date", ""]} rows={books.slice(-5).reverse().map((b) => {
          const last = loans.filter((l) => l.bookId === b.id).sort((x, y) => y.out.localeCompare(x.out))[0];
          return [b.title, b.id, b.total, last?.out || "Not issued", last?.due || "None", tools("Books", "books", b, !!last)];
        })} />
        <button className="btn small all" onClick={() => go("Books")}>{t("List all")}</button>
      </section>
    </div>
  </>);
}
