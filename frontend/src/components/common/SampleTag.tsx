import Badge from "../ui/Badge";

export default function SampleTag({ text = "Dữ liệu minh hoạ" }: { text?: string }) {
  return <Badge tone="neutral">{text}</Badge>;
}
