import { t } from "../utils/i18n.js";

export default function Discover({ lib }) {
  const { filter, setFilter, setOpen, session, pick, setPick, books, loans, holds, active, left, match, go, reserve, borrow, admin, query, setQuery } = lib;
  const times = (id) => loans.filter((l) => l.bookId === id).length;
  const Cover = ({ b }) => b.cover ? <img className="cover" src={b.cover} alt={b.title} /> : <span className={"cover c" + (books.indexOf(b) % 4)}><strong>{b.title}</strong><small>{b.author}</small></span>;
  const card = (b) => <button key={b.id} className="book" aria-pressed={pick === b.id} onClick={() => setPick(b.id)}>
    <Cover b={b} /><b>{b.title}</b><small>{b.author}</small></button>;
  const found = books.filter(match);
  const cats = ["All", ...new Set(books.map((b) => b.category))];
  const shown = found.filter((b) => filter === "All" || b.category === filter);
  const chosen = books.find((b) => b.id === pick) || books[0];
  const out = chosen && active.find((l) => l.bookId === chosen.id && l.userId === session);
  const stock = chosen ? left(chosen) : 0;
  return (<>
    <div className="page-toolbar no-print">
      <input className="search" aria-label="Search books" placeholder="Search discover" value={query} onChange={(e) => setQuery(e.target.value)} />
    </div>
    <div className="discover">
    <div className="shelves">
      <section className="card"><div className="head"><h2>{t("Most borrowed")}</h2>{admin && <button className="btn ghost small" onClick={() => go("Books")}>{t("See all")}</button>}</div>
        <div className="books">{[...found].sort((x, y) => times(y.id) - times(x.id)).slice(0, 4).map(card)}</div>
      </section>
      <section className="card"><h2>{t("Categories")}</h2>
        <div className="pills">{cats.map((c) => <button key={c} aria-pressed={c === filter} onClick={() => setFilter(c)}>{c}</button>)}</div>
        <div className="books">{shown.length ? shown.map(card) : <p>No books match your search.</p>}</div>
      </section>
    </div>
    {chosen && <aside className="detail">
      <Cover b={chosen} />
      <h2>{chosen.title}</h2><p>{chosen.author}</p>
      <div className="facts"><p><b>{times(chosen.id)}</b>Loans</p><p><b>{stock}/{chosen.total}</b>Available</p><p><b>{chosen.id}</b>Book ID</p></div>
      <p>{out ? `You have this book. Due ${out.due}.` : stock ? "Ready to borrow." : "All copies are on loan."}</p>
      {admin ? <button className="btn" onClick={() => { setPick(chosen.id); go("Loans"); setOpen(stock > 0); }}>{stock ? "Lend this book" : "View loans"}</button>
        : !out && (stock ? <p>Ask at the desk to borrow it.</p>
        : holds.some((r) => r.bookId === chosen.id && r.userId === session) ? <p>You’ve reserved this book.</p>
        : <button className="btn" onClick={() => reserve(chosen.id)}>{t("Reserve this book")}</button>)}
    </aside>}
    </div>
  </>);
}
