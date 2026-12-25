import { useState, useEffect } from "react";
import Notices from "./components/Notices.jsx";
import { t, setLang } from "./utils/i18n.js";
import "./styles/app.css";
import { ICONS } from "./components/icons.js";
import useLibrary from "./hooks/useLibrary.js";
import Login from "./pages/Login.jsx";
import Dashboard from "./pages/Dashboard.jsx";
import Discover from "./pages/Discover.jsx";
import Loans from "./pages/Loans.jsx";
import MyLoans from "./pages/MyLoans.jsx";
import Account from "./pages/Account.jsx";
import Reports from "./pages/Reports.jsx";
import Records from "./pages/Records.jsx";

const PAGES = { Dashboard, Discover, Loans, "My loans": MyLoans, Account, Reports };

export default function LibraryApp() {
  const lib = useLibrary();
  const { loaded, session, admin, page, go, name, signOut, toast } = lib;
  const [prefs, setPrefs] = useState(() => {
    try { return JSON.parse(localStorage.getItem("library-prefs")) || {}; } catch { return {}; }
  });
  const { lang = "en", dark = false } = prefs;
  setLang(lang);
  useEffect(() => {
    document.documentElement.dataset.theme = dark ? "dark" : "light";
    try { localStorage.setItem("library-prefs", JSON.stringify(prefs)); } catch {}
  }, [prefs]);
  if (!loaded) return <p>Loading…</p>;
  if (!session) return <Login lib={lib} />;
  const Page = PAGES[page] || Records;

  return (
    <div className="app">
      <nav>
        <h1>Library<small>Lending desk</small></h1>
        {(admin ? [...["Dashboard", "Discover", "Books", "Students", "Staff", "Loans", "Reports"], "Account"] : ["Discover", "My loans", "Account"]).map((p) => (
          <button key={p} aria-current={p === page ? "page" : undefined} onClick={() => go(p)}><svg viewBox="0 0 24 24" aria-hidden="true"><path d={ICONS[p]} /></svg>{t(p)}</button>
        ))}
      </nav>
      <main>
        <header>
          <h2>{t(page === "Dashboard" ? "Welcome to Dashboard" : page)}</h2>
          <div className="account no-print">
            <button className="btn ghost small" onClick={() => setPrefs({ ...prefs, lang: lang === "en" ? "km" : "en" })}>{lang === "en" ? "ខ្មែរ" : "English"}</button>
            <button className="btn ghost small" aria-label="Dark mode" aria-pressed={dark} onClick={() => setPrefs({ ...prefs, dark: !dark })}>{dark ? "☀️" : "🌙"}</button>
            <Notices lib={lib} />{admin ? t("Admin") : name(session)}<button className="btn ghost small" onClick={signOut}>{t("Sign out")}</button></div>
        </header>
        {lib.ask && <div className="overlay" onKeyDown={(e) => e.key === "Escape" && lib.setAsk(null)}>
          <div className="card" role="alertdialog" aria-modal="true" aria-labelledby="ask"><h2 id="ask">{t("Delete this record?")}</h2><p>{lib.ask.id}</p>
            <button className="btn ghost" autoFocus onClick={() => lib.setAsk(null)}>{t("Cancel")}</button>
            <button className="btn" onClick={() => { lib.doDel(lib.ask.key, lib.ask.id); lib.setAsk(null); }}>{t("Delete")}</button>
          </div></div>}
        <div className="content"><Page lib={lib} /></div>
        {toast && <div className="toast" role="status"><svg viewBox="0 0 24 24" aria-hidden="true"><path pathLength="1" d="M5 12l5 5 9-10" /></svg>{toast}</div>}
      </main>
    </div>
  );
}
