import { useEffect, useState } from "react";
export default function Header({ opened, onWall, onShelf }) {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 15000);
    return () => clearInterval(timer);
  }, []);
  return (
    <header className="wall-header">
      <div className="identity">
        <span className="avatar">SV</span>
        <div>
          Simone<small>La mia collezione</small>
        </div>
      </div>
      <nav aria-label="Vista collezione" className="view-toggle">
        <button aria-pressed={!opened} onClick={onWall}>
          Wall
        </button>
        <button aria-pressed={opened} onClick={onShelf}>
          Shelf
        </button>
      </nav>
      <div className="clock">
        {now.toLocaleTimeString("it-IT", {
          hour: "2-digit",
          minute: "2-digit",
        })}
        <small>
          {now.toLocaleDateString("it-IT", {
            weekday: "long",
            day: "numeric",
            month: "long",
          })}
        </small>
      </div>
    </header>
  );
}
