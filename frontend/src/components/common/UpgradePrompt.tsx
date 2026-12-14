import { Link } from "react-router-dom";
import Icon from "../ui/Icon";
import Button from "../ui/Button";
import { useApp } from "../../state/context";
import { TRIAL_DAYS } from "../../config/plans";

export default function UpgradePrompt({ title, desc, compact }: { title: string; desc: string; compact?: boolean }) {
  const app = useApp();
  return (
    <div className={`upgrade ${compact ? "upgrade--compact" : ""}`} role="region" aria-label="Mời nâng cấp">
      <span className="upgrade-icon"><Icon name="lock" size={28} /></span>
      <div className="upgrade-body">
        <h2>{title}</h2>
        <p>{desc}</p>
        <div className="upgrade-actions">
          <Link className="ui-btn ui-btn--primary" to="/bang-gia">Xem bảng giá</Link>
          {!app.trialUsed && (
            <Button variant="secondary" onClick={() => app.startTrial()}>Dùng thử Premium {TRIAL_DAYS} ngày</Button>
          )}
        </div>
      </div>
    </div>
  );
}
