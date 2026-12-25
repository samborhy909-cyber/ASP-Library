import { t } from "../utils/i18n.js";
const Table = ({ head, rows }) => (
  <div className="scroll">
    <table>
      <thead><tr>{head.map((h) => <th key={h}>{t(h)}</th>)}</tr></thead>
      <tbody>
        {rows.length ? rows.map((r, i) => <tr key={i}>{r.map((c, j) => <td key={j} data-label={t(head[j])}>{c}</td>)}</tr>)
          : <tr><td colSpan={head.length}>Nothing to show yet.</td></tr>}
      </tbody>
    </table>
  </div>
);
export default Table;
