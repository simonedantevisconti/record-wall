import { useCallback, useEffect, useRef, useState } from "react";
export default function useAudioPlayer(id) {
  const audio = useRef(null);
  const request = useRef(null);
  const [playing, setPlaying] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const stop = useCallback(() => {
    request.current?.abort();
    request.current = null;
    const element = audio.current;
    audio.current = null;
    if (element) {
      element.pause();
      element.removeAttribute("src");
      element.load();
    }
    setPlaying(false);
    setLoading(false);
    setError("");
  }, []);
  useEffect(() => () => {
    request.current?.abort();
    request.current = null;
    const element = audio.current;
    audio.current = null;
    if (element) {
      element.pause();
      element.removeAttribute("src");
      element.load();
    }
  }, []);
  const toggle = useCallback(async () => {
    if (!id) return;
    if (request.current) { stop(); return; }
    setError("");
    if (audio.current) {
      const element = audio.current;
      if (!element.paused) { element.pause(); return; }
      try { await element.play(); }
      catch { if (audio.current === element) setError("Premi Play di nuovo o riapri il vinile."); }
      return;
    }
    const controller = new AbortController();
    request.current = controller;
    setLoading(true);
    try {
      const response = await fetch("/.netlify/functions/audio", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id }),
        signal: controller.signal,
        cache: "no-store",
      });
      if (response.status === 422 || response.status === 404) throw new Error("Audio non disponibile.");
      if (!response.ok) throw new Error("Connessione alla libreria audio non disponibile.");
      const { url } = await response.json();
      if (controller.signal.aborted) return;
      if (!url) throw new Error("Audio non disponibile.");
      const element = new Audio(url);
      audio.current = element;
      element.addEventListener("playing", () => { if (audio.current === element) setPlaying(true); });
      for (const event of ["pause", "ended", "waiting"]) {
        element.addEventListener(event, () => { if (audio.current === element) setPlaying(false); });
      }
      element.addEventListener("error", () => {
        if (audio.current === element) { stop(); setError("Impossibile leggere il file audio."); }
      });
      try { await element.play(); }
      catch { if (audio.current === element) setError("Premi Play di nuovo per avviare l'audio."); }
    } catch (err) {
      if (!controller.signal.aborted) setError(err.message || "Errore audio.");
    } finally {
      if (request.current === controller) { request.current = null; setLoading(false); }
    }
  }, [id, stop]);
  return { playing, loading, error, stop, toggle };
}
