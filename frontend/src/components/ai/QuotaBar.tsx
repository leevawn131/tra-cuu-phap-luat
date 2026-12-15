import Icon from "../ui/Icon";
import { useApp } from "../../state/context";
import { PLANS } from "../../config/plans";

export default function QuotaBar() {
  const app = useApp();
  return (
    <span className={`quota ${app.questionsLeft === 0 ? "quota--zero" : ""}`} aria-live="polite">
      <Icon name="chat_bubble" size={18} /> Còn {app.questionsLeft}/{app.limit} câu hôm nay (gói {PLANS[app.plan].name})
    </span>
  );
}
