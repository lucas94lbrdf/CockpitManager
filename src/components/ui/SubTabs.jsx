import { C } from '../../constants';

export function SubTabs({ tabs, active, onChange, color = C.gold }) {
  return (
    <div style={{ display: "flex", gap: 1, marginBottom: 12, overflowX: "auto" }}>
      {tabs.map((t) => (
        <button
          key={t.key}
          onClick={() => onChange(t.key)}
          style={{
            padding: "5px 12px",
            fontFamily: "Barlow Condensed",
            fontSize: 10,
            fontWeight: 600,
            textTransform: "uppercase",
            background: active === t.key ? `${color}15` : "transparent",
            color: active === t.key ? color : C.muted,
            border: "none",
            borderBottom: active === t.key ? `2px solid ${color}` : "2px solid transparent",
            cursor: "pointer",
            whiteSpace: "nowrap",
          }}
        >
          {t.icon} {t.label}
        </button>
      ))}
    </div>
  );
}
