import { C } from '../../constants';

export function Btn({ children, onClick, v = "primary", disabled, small, style: sx }) {
  const V = {
    primary: [C.red, "#fff"],
    secondary: ["#121228", C.text],
    gold: [C.goldDim, C.gold],
    green: [C.greenDim, C.green],
    danger: [C.redDim, C.red],
    blue: [C.blueDim, C.blue],
    purple: [C.purpleDim, C.purple],
    orange: [C.orangeDim, C.orange],
    cyan: [C.cyanDim, C.cyan],
    pink: [C.pinkDim, C.pink],
  };
  const [bg, c] = V[v] || V.primary;

  return (
    <button
      onClick={onClick}
      disabled={disabled}
      style={{
        padding: small ? "4px 10px" : "8px 16px",
        fontSize: small ? 10 : 12,
        fontFamily: "Barlow Condensed",
        fontWeight: 600,
        textTransform: "uppercase",
        letterSpacing: 1,
        background: bg,
        color: disabled ? C.muted : c,
        border: `1px solid ${disabled ? C.border : c}33`,
        borderRadius: 3,
        cursor: disabled ? "not-allowed" : "pointer",
        opacity: disabled ? .45 : 1,
        transition: "all 0.15s",
        ...sx,
      }}
    >
      {children}
    </button>
  );
}
