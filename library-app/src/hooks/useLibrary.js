import { useState, useEffect } from "react";
import { iso, addDays, late } from "../utils/date.js";
import { readSaved, writeSaved, hash } from "../utils/storage.js";
import { SEED, RULES } from "../data/seed.js";

export default function useLibrary() {
  const [db, setDb] = useState(SEED);
  const [page, setPage] = useState("Dashboard");
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("All");
  const [editing, setEditing] = useState(null);
  const [member, setMember] = useState(null);
  const [open, setOpen] = useState(false);
  const [session, setSession] = useState(null);
  const [accounts, setAccounts] = useState({ "admin@library.test": { hash: "5e480b1bbd04dc9cee6cedd386cdf5b061159df32fb4dc9c98a38c56d534d459", who: "admin" }, "dara@library.test": { hash: "b8c06fd71bc7828a858b9aeaf3c2b3e2042d6eac26b8f4346a9adfbce1e906c1", who: "S01" } });
  const [loaded, setLoaded] = useState(false);
  const [canSave, setCanSave] = useState(false);
  useEffect(() => {
    readSaved().then((raw) => {
      if (raw) { const data = JSON.parse(raw); setDb(data.db); setAccounts(data.accounts); }
      setCanSave(true);
    }).catch(() => say("Saved data couldn’t be read. Changes won’t be saved.")).finally(() => setLoaded(true));
  }, []);
  const [pick, setPick] = useState(null);
  const [toast, setToast] = useState("");
  const say = (t) => { setToast(t); setTimeout(() => setToast(""), 2500); };

  const { books, users, loans, holds = [] } = db;
  useEffect(() => { if (canSave) writeSaved(JSON.stringify({ db, accounts })); }, [db, accounts, canSave]);
  const active = loans.filter((l) => !l.returned);
  const overdue = active.filter((l) => late(l));
  const left = (b) => b.total - active.filter((l) => l.bookId === b.id).length;
  const free = books.filter((b) => left(b) > 0);
  const title = (id) => books.find((b) => b.id === id)?.title;
  const name = (id) => users.find((u) => u.id === id)?.name;
  const match = (o) => Object.values(o).join(" ").toLowerCase().includes(query.toLowerCase());
  const go = (p) => { setPage(p); setQuery(""); setFilter("All"); setEditing(null); setMember(null); setOpen(false); };

  const add = (key, item) => {
    if (db[key].some((x) => x.id.toLowerCase() === item.id.toLowerCase())) return `ID ${item.id} is already used.`;
    setDb({ ...db, [key]: [...db[key], item] });
    say(`Added ${item.title || item.name}`);
  };
  const save = (key, item) => {
    if (key === "books") {
      const lent = active.filter((l) => l.bookId === (editing?.id || item.id)).length;
      if (!Number.isInteger(Number(item.total))) return "Total copies must be a whole number.";
      if (Number(item.total) < lent) return `${lent} copies are on loan, so the total can’t be lower.`;
    }
    if (!editing) return add(key, item);
    setDb({ ...db, [key]: db[key].map((x) => (x.id === editing.id ? { ...x, ...item, id: x.id } : x)) });
    setEditing(null); setOpen(false); say("Changes saved");
  };
  const fee = (l) => late(l) * l.rate;
  const [ask, setAsk] = useState(null);
  const del = (key, id) => setAsk({ key, id });
  const doDel = (key, id) => {
    setDb({ ...db, [key]: db[key].filter((x) => x.id !== id), holds: holds.filter((r) => r.bookId !== id && r.userId !== id) });
    if (key === "users") setAccounts(Object.fromEntries(Object.entries(accounts).filter(([, x]) => x.who !== id)));
    setEditing(null); say("Deleted");
  };
  const canRenew = (l) => !l.returned && !late(l) && !l.renewed && !holds.some((r) => r.bookId === l.bookId);
  const patchLoan = (id, change, message) => { setDb({ ...db, loans: loans.map((l) => (l.id === id ? { ...l, ...change } : l)) }); say(message); };
  const renew = (l) => patchLoan(l.id, { due: addDays(l.due, RULES[users.find((u) => u.id === l.userId).role].days), renewed: true }, "Loan renewed");
  const reserve = (bookId) => { setDb({ ...db, holds: [...holds, { bookId, userId: session, date: iso() }] }); say("Book reserved"); };
  const cancelHold = (h) => { setDb({ ...db, holds: holds.filter((r) => r !== h) }); say("Reservation removed"); };
  const payment = (l) => !fee(l) ? "None" : l.paid ? "Paid" : "Unpaid";
  const borrow = ({ bookId, userId, staffId, rate }) => {
    const user = users.find((u) => u.id === userId);
    const { days, max } = RULES[user.role];
    if (active.filter((l) => l.userId === userId).length >= max) return `${user.name} already has ${max} active loans.`;
    if (active.some((l) => l.userId === userId && l.bookId === bookId)) return `${user.name} already has this book.`;
    if (holds.filter((r) => r.bookId === bookId && r.userId !== userId).length >= left(books.find((b) => b.id === bookId))) return "The remaining copies are reserved for other members.";
    const id = "L" + String(loans.length + 1).padStart(2, "0");
    setDb({ ...db, loans: [...loans, { id, bookId, userId, staffId, rate: Number(rate), out: iso(), due: addDays(iso(), days), returned: "" }], holds: holds.filter((r) => !(r.bookId === bookId && r.userId === userId)) });
    say(`Lent to ${user.name}`);
  };
  const giveBack = (id) => { setDb({ ...db, loans: loans.map((l) => (l.id === id ? { ...l, returned: iso() } : l)) }); say("Book returned"); };

  const staff = users.filter((u) => u.role === "Staff");
  const admin = session === "admin";
  const signIn = (who) => { setSession(who); go(who === "admin" ? "Dashboard" : "Discover"); setPick(null); };
  const signOut = () => setSession(null);

  return { ask, setAsk, doDel, page, query, setQuery, filter, setFilter, editing, setEditing, member, setMember, open, setOpen, session, pick, setPick, toast, say, accounts, setAccounts, loaded, books, users, loans, holds, active, overdue, left, free, title, name, match, go, save, fee, del, canRenew, patchLoan, renew, reserve, cancelHold, payment, borrow, giveBack, staff, admin, signIn, signOut };
}
