import { C } from '../../constants';

export function StatBox({ label, value, color = C.text, sub }) {
  return (
    <div>
      <div style={{ fontFamily: "Share Tech Mono", fontSize: 8, color: C.muted }}>
        {label}
      </div>
      <div style={{ fontFamily: "Orbitron", fontSize: 14, fontWeight: 700, color }}>
        {value}
      </div>
      {sub && (
        <div style={{ fontFamily: "Share Tech Mono", fontSize: 8, color: C.dim }}>
          {sub}
        </div>
      )}
    </div>
  );
}
