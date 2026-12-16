export default function Shelf({ records, selected, onSelect, style }) {
  return (
    <div className="shelf" style={style} aria-label="Scaffale dei vinili">
      {records.map((r, i) => (
        <button
          key={r.id}
          data-record-index={r.id - 1}
          className={`spine ${selected === r.id ? "raised" : ""}`}
          style={{
            "--spine": r.color,
            "--height": `${101 + ((i * 7) % 11)}px`,
            "--lean": `${(((i * 13) % 17) - 8) / 10}deg`,
            color: ["#b9dbe3", "#e8ddd0", "#ddd9d2"].includes(r.color)
              ? "#17181c"
              : "#f6f3ec",
          }}
          aria-label={`${r.title} — ${r.artist}`}
          onClick={(e) => onSelect(r.id, e.currentTarget)}
        >
          <span className="spine-text">
            <b>{r.title}</b>
            <small>{r.artist}</small>
          </span>
          <span className="spine-glyph">⊙</span>
          <span className="tooltip">
            {r.title}
            <small>{r.artist}</small>
          </span>
        </button>
      ))}
    </div>
  );
}
