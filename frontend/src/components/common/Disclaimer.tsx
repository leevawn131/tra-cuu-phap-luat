import Icon from "../ui/Icon";
import { DISCLAIMER } from "../../data/chat";

export default function Disclaimer({ className = "" }: { className?: string }) {
  return (
    <p className={`disclaimer ${className}`.trim()}>
      <Icon name="info" size={18} /> {DISCLAIMER}
    </p>
  );
}
