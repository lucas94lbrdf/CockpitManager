import { C } from '../constants';
import { Card } from './ui';

export function News({ G }) {
  return (
    <div>
      {G.news.length === 0 ? (
        <Card>
          <div style={{ fontFamily: "Barlow", color: C.dim, textAlign: "center", padding: 16, fontSize: 11 }}>
            Sem notícias.
          </div>
        </Card>
      ) : (
        G.news.slice().reverse().map((n, i) => (
          <Card
            key={i}
            accent={
              n.t === "result" ? C.gold
                : n.t === "drama" ? C.orange
                  : n.t === "fia" ? C.red
                    : n.t === "shady" ? C.purple
                      : n.t === "market" ? C.cyan
                        : n.t === "academy" ? C.cyan
                          : n.t === "bank" ? C.blue
                            : n.t === "contract" ? C.green
                              : C.blue
            }
            style={{ marginBottom: 4 }}
          >
            <div style={{ fontFamily: "Share Tech Mono", fontSize: 7, color: C.muted }}>
              RD {n.r} • {n.t?.toUpperCase()}
            </div>
            <div style={{ fontFamily: "Barlow", fontSize: 10, color: C.text }}>
              {n.text}
            </div>
          </Card>
        ))
      )}
    </div>
  );
}
