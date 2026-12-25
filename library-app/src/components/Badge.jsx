import { t } from "../utils/i18n.js";
const Badge = ({ s }) => <span className={"badge " + s}>{t(s)}</span>;
export default Badge;
