import Icon from "./Icon";

export type TabDef = { id: string; label: string; icon?: string; locked?: boolean };

export default function Tabs({ tabs, value, onChange, label }: { tabs: TabDef[]; value: string; onChange: (id: string) => void; label: string }) {
  return (
    <div className="ui-tabs" role="tablist" aria-label={label}>
      {tabs.map((t) => (
        <button key={t.id} type="button" role="tab" id={`tab-${t.id}`} aria-selected={value === t.id} aria-controls={`panel-${t.id}`}
          className={`ui-tab ${value === t.id ? "is-active" : ""}`} onClick={() => onChange(t.id)}>
          {t.icon && <Icon name={t.icon} size={20} />}
          {t.label}
          {t.locked && <Icon name="lock" size={16} label="Yêu cầu gói Premium" />}
        </button>
      ))}
    </div>
  );
}
