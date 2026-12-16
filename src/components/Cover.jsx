import { useState } from "react";
const covers = import.meta.glob("../assets/vinili/*", {
  eager: true,
  query: "?url",
  import: "default",
});
export default function Cover({ record }) {
  const [failed, setFailed] = useState(false);
  const src = covers[`../assets/vinili/${record.cover}`];
  return (
    <span className="cover-art" style={{ background: record.color }}>
      {src && !failed ? (
        <img
          src={src}
          alt={`${record.title} — ${record.artist}`}
          draggable="false"
          onError={() => setFailed(true)}
        />
      ) : (
        <span className="fallback-art">
          <small>{record.artist}</small>
          <i />
          <strong>{record.title}</strong>
        </span>
      )}
    </span>
  );
}
