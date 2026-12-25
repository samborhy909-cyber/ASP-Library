import { opt } from "../utils/format.js";
import { hash } from "../utils/storage.js";
import { F } from "../data/fields.js";
import Form from "../components/Form.jsx";

export default function Account({ lib }) {
  const { member, session, say, accounts, setAccounts, users, admin } = lib;
  const emailOf = (who) => Object.keys(accounts).find((e) => accounts[e].who === who);
  const setPassword = async (email, password) => {
    setAccounts({ ...accounts, [email]: { ...accounts[email], hash: await hash(email, password) } });
    say("Password changed");
  };
  const pw = (key, label) => F(key, label, "password");
  return (<>
    <h2>Change your password</h2>
    <Form action="Change password" fields={[pw("old", "Current password"), pw("next", "New password"), pw("again", "Confirm new password")]}
      onSubmit={async (v) => {
        const email = emailOf(session);
        if (accounts[email].hash !== await hash(email, v.old)) return "Current password is incorrect.";
        if (v.next.length < 6) return "Use at least 6 characters.";
        if (v.next !== v.again) return "The new passwords don’t match.";
        await setPassword(email, v.next);
      }} />
    {admin && <><h2>Reset a member’s password</h2>
      <Form action="Reset password" fields={[F("who", "Member", "select", opt(users, (u) => `${u.name} (${u.id})`)), pw("next", "Temporary password")]}
        onSubmit={async (v) => {
          const email = emailOf(v.who);
          if (!email) return "This member hasn’t signed up yet.";
          if (v.next.length < 6) return "Use at least 6 characters.";
          await setPassword(email, v.next);
        }} /></>}
  </>);
}
