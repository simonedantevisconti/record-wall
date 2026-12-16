import Cover from "./Cover.jsx";
export default function RecordPlayer({
  record,
  playing,
  loading,
  error,
  onPlay,
  onClose,
  onStep,
  origin,
}) {
  return (
    <>
      <div
        className={`record-stage ${playing ? "playing" : ""}`}
        style={{
          "--album-color": record.color,
          "--from-x": `${origin.x}px`,
          "--from-y": `${origin.y}px`,
        }}
      >
        <button
          className="disc"
          aria-label={playing ? "Pausa" : "Riproduci"}
          onClick={onPlay}
        >
          <span className="disc-label">
            <Cover key={record.id} record={record} />
          </span>
        </button>
        <button
          className="sleeve"
          onClick={onClose}
          aria-label="Riponi il vinile"
        >
          <Cover key={record.id} record={record} />
        </button>
        <div className="tonearm" aria-hidden="true">
          <i />
        </div>
      </div>
      <div className="record-info">
        <span>{record.artist}</span>
        <h1>{record.title}</h1>
        <small>
          LP · {record.year}
          {record.value !== null ? ` · €${record.value}` : ""}
        </small>
      </div>
      <div className="player">
        <div className="player-cover">
          <Cover key={record.id} record={record} />
        </div>
        <div className="player-meta">
          <b>{record.title}</b>
          <small>{loading ? "Caricamento…" : playing ? "In riproduzione" : "Ascolta il brano"}</small>
        </div>
        <div
          className={`equalizer ${playing ? "active" : ""}`}
          aria-hidden="true"
        >
          <i />
          <i />
          <i />
          <i />
        </div>
        <div className="controls">
          <button aria-label="Precedente" onClick={() => onStep(-1)}>
            ‹
          </button>
          <button aria-label={playing ? "Pausa" : "Riproduci"} onClick={onPlay}>
            {loading ? "…" : playing ? "Ⅱ" : "▶"}
          </button>
          <button aria-label="Successivo" onClick={() => onStep(1)}>
            ›
          </button>
        </div>
        {error && <p className="audio-error" role="alert">{error}</p>}
      </div>
    </>
  );
}
