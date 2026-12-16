import { useState, useEffect, useRef, useCallback } from "react";
import useAudioPlayer from "../hooks/useAudioPlayer.js";
import records from "../data/vinili.json";
import Header from "../components/Header.jsx";
import Footer from "../components/Footer.jsx";
import Shelf from "../components/Shelf.jsx";
import Cover from "../components/Cover.jsx";
import RecordPlayer from "../components/RecordPlayer.jsx";
import "../styles/scene.css";
import "../styles/components.css";
import "../styles/player.css";
const wrap = (i) => (i + records.length) % records.length;
function dimensions() {
  const scale = Math.max(innerWidth / 1600, innerHeight / 893),
    left = (1600 - innerWidth / scale) / 2,
    right = 1600 - left;
  return {
    scale,
    left: Math.max(240, left + 8),
    right: Math.min(1265, right - 8),
    visible: innerWidth / scale,
  };
}
export default function HomePage() {
  const [size, setSize] = useState(dimensions),
    [focus, setFocus] = useState(5),
    [selected, setSelected] = useState(null),
    [origin, setOrigin] = useState({ x: 0, y: 300 });
  const drag = useRef(null),
    wheel = useRef(0),
    wall = useRef(null),
    shelfRef = useRef(null);
  const active = selected === null ? null : records[selected];
  const { playing, loading, error, stop, toggle } = useAudioPlayer(active?.id);
  const close = useCallback(() => {
    stop();
    setSelected(null);
  }, [stop]);
  const open = useCallback(
    (index, el) => {
      stop();
      setFocus(index);
      const base = wall.current?.getBoundingClientRect();
      const spine =
        el || shelfRef.current?.querySelector(`[data-record-index="${index}"]`);
      const rect = spine?.getBoundingClientRect();
      setOrigin(
        rect && base
          ? {
              x:
                (rect.left + rect.width / 2 - base.left) / size.scale -
                (size.right - size.left) / 2 +
                30,
              y: (rect.top - base.top) / size.scale - 143,
            }
          : { x: 0, y: 350 },
      );
      setSelected(index);
    },
    [stop, size],
  );
  const step = useCallback(
    (delta) => {
      if (selected !== null) open(wrap(selected + delta));
      else setFocus((i) => wrap(i + delta));
    },
    [selected, open],
  );
  useEffect(() => {
    const resize = () => setSize(dimensions());
    window.addEventListener("resize", resize);
    return () => window.removeEventListener("resize", resize);
  }, []);
  useEffect(() => {
    const key = (e) => {
      if (e.key === "Escape") close();
      if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
        e.preventDefault();
        step(e.key === "ArrowLeft" ? -1 : 1);
      }
      if (
        e.code === "Space" &&
        selected !== null &&
        e.target.tagName !== "BUTTON"
      ) {
        e.preventDefault();
        toggle();
      }
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [close, step, toggle, selected]);
  const shelfLeft = Math.max(420, (1600 - size.visible) / 2 + 8),
    shelfRight = Math.min(1262, (1600 + size.visible) / 2 - 8),
    count = Math.max(
      1,
      Math.min(records.length, Math.floor((shelfRight - shelfLeft) / 18.3)),
    ),
    start = Math.max(
      0,
      Math.min(records.length - count, focus - Math.floor(count / 2)),
    );
  return (
    <main className="viewport">
      <div
        className="scene"
        style={{ transform: `translate(-50%,-50%) scale(${size.scale})` }}
      >
        <section
          ref={wall}
          className={`wall ${size.right - size.left < 700 ? "compact" : ""}`}
          style={{ left: size.left, width: size.right - size.left }}
        >
          <Header
            opened={selected !== null}
            onWall={close}
            onShelf={() => open(focus)}
          />
          {active ? (
            <RecordPlayer
              key={active.id}
              record={active}
              playing={playing}
              loading={loading}
              error={error}
              onPlay={toggle}
              onClose={close}
              onStep={step}
              origin={origin}
            />
          ) : (
            <>
              <div
                className="carousel"
                onWheel={(e) => {
                  if (Date.now() - wheel.current > 350) {
                    wheel.current = Date.now();
                    step((e.deltaX || e.deltaY) > 0 ? 1 : -1);
                  }
                }}
                onPointerDown={(e) => {
                  drag.current = e.clientX;
                }}
                onPointerUp={(e) => {
                  if (drag.current !== null) {
                    const delta = e.clientX - drag.current;
                    if (Math.abs(delta) > 30)
                      step(
                        -Math.sign(delta) *
                          Math.max(
                            1,
                            Math.round(Math.abs(delta) / size.scale / 129),
                          ),
                      );
                    drag.current = null;
                  }
                }}
              >
                <div
                  className="cover-track"
                  style={{
                    transform: `translateX(calc(-${focus * 129 + 60}px))`,
                  }}
                >
                  {records.map((r, i) => (
                    <button
                      key={r.id}
                      className={`album ${i === focus ? "focused" : ""}`}
                      onClick={() => (i === focus ? open(i) : setFocus(i))}
                      aria-label={`${r.title} — ${r.artist}`}
                    >
                      <Cover record={r} />
                      {i === focus && (
                        <span className="album-caption">
                          <b>{r.artist}</b>
                          {r.title}
                          <small>{r.year}</small>
                        </span>
                      )}
                    </button>
                  ))}
                </div>
              </div>
              <div className="hint">
                Estrai un vinile dallo scaffale · {records.length} dischi
              </div>
            </>
          )}
        </section>
        <div ref={shelfRef}>
          <Shelf
            records={records.slice(start, start + count)}
            selected={active?.id}
            onSelect={(id, el) =>
              open(
                records.findIndex((record) => record.id === id),
                el,
              )
            }
            style={{ left: shelfLeft, width: count * 18.3 }}
          />
        </div>
      </div>
      <Footer />
    </main>
  );
}
