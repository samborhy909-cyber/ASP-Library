import { t } from "../utils/i18n.js";
import { FIELDS } from "../data/fields.js";
import Form from "../components/Form.jsx";
import Table from "../components/Table.jsx";
import LoanList from "../components/LoanList.jsx";

export default function Records({ lib }) {
  const { page, editing, setEditing, member, setMember, open, setOpen, books, users, loans, left, name, match, save, del, query, setQuery } = lib;
  const fields = FIELDS[page];
  const isBook = page === "Books";
  const role = page === "Students" ? "Student" : "Staff";
  const list = (isBook ? books : users.filter((u) => u.role === role)).filter(match);
  return (<>
    <div className="page-toolbar no-print">
      <button className="btn add" onClick={() => { setOpen(!(open || editing)); setEditing(null); }}>{open || editing ? "Close form" : isBook ? "Add book" : role === "Student" ? "Register student" : "Hire staff"}</button>
      <input className="search" aria-label={"Search " + page} placeholder={"Search " + page.toLowerCase()} value={query} onChange={(e) => setQuery(e.target.value)} />
    </div>
    {(open || editing) && <Form key={page + editing?.id} fields={fields} initial={editing || {}} lockId={!!editing}
      action={editing ? "Save changes" : isBook ? "Add book" : role === "Student" ? "Register student" : "Hire staff"}
      onSubmit={(x) => (isBook ? save("books", x) : save("users", { ...x, role }))} />}
    <section className="card">
      <Table head={[...fields.map((f) => f.label), isBook ? "Available" : "Loans", ""]}
        rows={list.map((x) => [...fields.map((f) => f.key === "cover" ? (x.cover ? <img className="thumb" src={x.cover} alt="" /> : "None") : f.key === "name" ? <span className="who"><i>{x.name.split(" ").map((w) => w[0]).join("").slice(0, 2)}</i>{x.name}</span> : x[f.key]),
          isBook ? <span className="stock"><span className={"badge " + (left(x) ? "Available" : "Borrowed")}>{left(x)} of {x.total}</span><i><b style={{ width: `${(left(x) / x.total) * 100}%` }} /></i></span>
            : <button className="btn small" onClick={() => setMember(x.id)}>{t("History")}</button>,
          <>
            <button className="btn small" onClick={() => setEditing(x)}>{t("Edit")}</button>{" "}
            {isBook && !loans.some((l) => l.bookId === x.id) && <button className="btn small" onClick={() => del("books", x.id)}>{t("Delete")}</button>}
            {!isBook && !loans.some((l) => l.userId === x.id || l.staffId === x.id) && <button className="btn small" onClick={() => del("users", x.id)}>{t("Delete")}</button>}
          </>])} />
    </section>
    {member && <section className="card"><h2>Loan history: {name(member)}</h2><LoanList lib={lib} list={loans.filter((l) => l.userId === member)} /></section>}
  </>);
}
