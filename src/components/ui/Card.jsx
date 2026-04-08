import { C } from '../../constants';

export function Card({ children, title, accent, style: sx }) {
  return (
    <div style={{
      background: C.bg1,
      border: `1px solid ${C.border}`,
      borderRadius: 5,
      padding: "12px 14px",
      borderTop: accent ? `2px solid ${accent}` : undefined,
      ...sx,
    }}>
      {title && (
        <div style={{
          fontFamily: "Orbitron",
          fontSize: 9,
          fontWeight: 700,
          color: accent || C.dim,
          textTransform: "uppercase",
          letterSpacing: 2,
          marginBottom: 8,
        }}>
          {title}
        </div>
      )}
      {children}
    </div>
  );
}
