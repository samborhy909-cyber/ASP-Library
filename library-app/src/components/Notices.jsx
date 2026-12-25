import { useState } from "react";
import { late, shift } from "../utils/date.js";
import { t } from "../utils/i18n.js";

export default function Notices({ lib }) {
  const [show, setShow] = useState(false);
  const { admin, session, active, holds, left, books, title, name } = lib;
  const mine = (x) => admin || x.userId === session;
  const list = [
    ...active.filter((l) => mine(l) && (late(l) || l.due <= shift(2))).map((l) => `${title(l.bookId)}${admin ? `, ${name(l.userId)}` : ""}: ${late(l) ? `${late(l)} days late` : `due ${l.due}`}`),
    ...holds.filter((h) => mine(h) && left(books.find((b) => b.id === h.bookId)) > 0).map((h) => `${title(h.bookId)} is available${admin ? ` for ${name(h.userId)}` : ""}`)];
  return <div className="notices">
    <button className="btn ghost small" aria-expanded={show} aria-label={t("Notifications")} onClick={() => setShow(!show)}>🔔 {list.length}</button>
    {show && <ul className="card">{list.length ? list.map((x, i) => <li key={i}>{x}</li>) : <li>No notifications</li>}</ul>}
  </div>;
}
