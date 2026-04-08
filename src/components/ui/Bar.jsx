import { C } from '../../constants';
import { CL } from '../../utils';

export function Bar({ val, max = 100, color = C.green, h = 5, label, right }) {
  return (
    <div style={{ width: "100%" }}>
      {(label || right) && (
        <div style={{
          display: "flex",
          justifyContent: "space-between",
          fontSize: 10,
          fontFamily: "Barlow Condensed",
          color: C.dim,
          marginBottom: 2,
        }}>
          <span>{label}</span>
          <span style={{ color: C.text, fontWeight: 600 }}>{right ?? Math.round(val)}</span>
        </div>
      )}
      <div style={{
        height: h,
        background: "#08081a",
        borderRadius: h / 2,
        overflow: "hidden",
      }}>
        <div style={{
          height: "100%",
          width: `${CL((val / max) * 100, 0, 100)}%`,
          background: color,
          borderRadius: h / 2,
          transition: "width 0.3s",
        }} />
      </div>
    </div>
  );
}
