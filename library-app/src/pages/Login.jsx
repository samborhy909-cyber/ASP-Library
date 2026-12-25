import { useState } from "react";
import { hash } from "../utils/storage.js";

export default function Login({ lib }) {
  const { member, open, accounts, setAccounts, users, admin, signIn } = lib;
  const [auth, setAuth] = useState({});
  const [signUp, setSignUp] = useState(false);
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const [loginError, setLoginError] = useState("");
  const enter = (who) => { setBusy(true); setLoginError(""); setTimeout(() => { setBusy(false); signIn(who); }, 700); };
  const submitAuth = async (e) => {
    e.preventDefault();
    const email = (auth.email || "").trim().toLowerCase();
    const password = (auth.password || "").trim();
    if (!signUp) return accounts[email]?.hash === await hash(email, password) ? enter(accounts[email].who) : setLoginError("Email or password is incorrect.");
    const u = users.find((x) => x.id.toLowerCase() === (auth.id || "").trim().toLowerCase());
    const msg = !u ? "No member has that ID. Ask the librarian for yours."
      : Object.values(accounts).some((x) => x.who === u.id) ? "That member already has an account."
      : !/^\S+@\S+\.\S+$/.test(email) ? "Enter a valid email."
      : accounts[email] ? "That email is already used."
      : password.length < 6 ? "Use at least 6 characters for the password."
      : password !== (auth.confirm || "").trim() ? "The passwords don’t match." : "";
    if (msg) return setLoginError(msg);
    setAccounts({ ...accounts, [email]: { hash: await hash(email, password), who: u.id } });
    enter(u.id);
  };
  const input = (key, label, type = "text") => (
    <input aria-label={label} placeholder={label} type={type === "password" && show ? "text" : type}
      value={auth[key] || ""} onChange={(e) => setAuth({ ...auth, [key]: e.target.value })} />
  );

  return (
    <div className="login">
      <div className="frame" onMouseMove={(e) => {
        const r = e.currentTarget.getBoundingClientRect();
        e.currentTarget.style.setProperty("--ry", `${((e.clientX - r.left) / r.width - 0.5) * 8}deg`);
        e.currentTarget.style.setProperty("--rx", `${(0.5 - (e.clientY - r.top) / r.height) * 8}deg`);
      }} onMouseLeave={(e) => e.currentTarget.removeAttribute("style")}>
        <div className="art">
          <b>Library</b>
          <h1>Open a book,<br />open a door</h1>
          <p className="typing">Your next story is waiting.</p>
          <i className="float one" aria-hidden="true" /><i className="float two" aria-hidden="true" />
          <div className="stack" aria-hidden="true">
            {[["#e8786d", "Stories"], ["#c9cf3a", "Science"], ["#0f5c68", "History"], ["#f2b84b", "Poetry"]].map(([c, t], i) =>
              <span key={t} style={{ animationDelay: `${(3 - i) * 0.15}s`, background: c, width: 180 + ((i * 47) % 70), marginLeft: (i % 2) * 24 }}>{t}</span>)}
          </div>
        </div>
        <form key={String(signUp)} onSubmit={submitAuth} noValidate>
          <h2>{signUp ? "Create your account" : "Welcome to the Library"}</h2>
          {signUp && input("id", "Member ID")}
          {input("email", "Email", "email")}
          {input("password", "Password", "password")}
          {signUp && input("confirm", "Confirm password", "password")}
          <label className="check"><input type="checkbox" checked={show} onChange={() => setShow(!show)} />Show password</label>
          <button className="go" disabled={busy}>{busy ? "Signing in" : signUp ? "Sign up" : "Sign in"}{busy ? <i className="spin" aria-hidden="true" /> : <span aria-hidden="true">→</span>}</button>
          {loginError && <p role="alert" className="error">{loginError}</p>}
          <p>{signUp ? "Already have an account?" : "New member?"} <button type="button" className="link" onClick={() => { setSignUp(!signUp); setLoginError(""); }}>{signUp ? "Sign in" : "Sign up"}</button></p>
          {!signUp && <p>Forgot your password? Ask the librarian to reset it.</p>}
          {!signUp && <p className="demo">Demo admin: admin@library.test / admin123<br />Demo member: dara@library.test / dara123</p>}
        </form>
      </div>
    </div>
  );
}
