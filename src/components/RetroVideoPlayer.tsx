import { useEffect, useRef, useState } from "react";
import { Play, Pause, Square, SkipBack, SkipForward, Volume2, VolumeX, Maximize2, Minimize2, Minus, X, ExternalLink } from "lucide-react";
import "./retro-video-player.css";

type Player = {
  playVideo(): void; pauseVideo(): void; seekTo(seconds: number, allowSeekAhead: boolean): void;
  getDuration(): number; getCurrentTime(): number; getPlayerState(): number;
  getVolume(): number; setVolume(volume: number): void; isMuted(): boolean; mute(): void; unMute(): void;
  destroy(): void;
};
type PlayerWindow = Window & { YT?: { Player: new (element: HTMLElement, options: {
  events: { onReady: (event: { target: Player }) => void; onStateChange: (event: { target: Player; data: number }) => void; onError: () => void };
}) => Player } };
const clock = (time: number) => {
  const seconds = Math.max(0, Math.floor(Number.isFinite(time) ? time : 0));
  return Math.floor(seconds / 60) + ":" + String(seconds % 60).padStart(2, "0");
};
export function RetroVideoPlayer({ id, title, channel, onClose }: { id: string; title: string; channel: string; onClose: () => void }) {
  const windowRef = useRef<HTMLDivElement>(null);
  const host = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const player = useRef<Player | null>(null);
  const [ready, setReady] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [duration, setDuration] = useState(0);
  const [elapsed, setElapsed] = useState(0);
  const [volume, setVolume] = useState(100);
  const [muted, setMuted] = useState(false);
  const [minimized, setMinimized] = useState(false);
  const [maximized, setMaximized] = useState(true);
  const [failed, setFailed] = useState(false);
  const [status, setStatus] = useState("Opening media…");
  const watchUrl = "https://www.youtube.com/watch?v=" + id;

  useEffect(() => {
    const previousFocus = document.activeElement as HTMLElement | null;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") { event.preventDefault(); onClose(); }
      if (event.key === "Tab" && windowRef.current) {
        const items = Array.from(windowRef.current.querySelectorAll<HTMLElement>('button:not(:disabled), a[href], input:not(:disabled), iframe'));
        if (items.length && event.shiftKey && document.activeElement === items[0]) { event.preventDefault(); items[items.length - 1].focus(); }
        else if (items.length && !event.shiftKey && document.activeElement === items[items.length - 1]) { event.preventDefault(); items[0].focus(); }
      }
    };
    document.addEventListener("keydown", handleKey);
    return () => { document.body.style.overflow = previousOverflow; document.removeEventListener("keydown", handleKey); previousFocus?.focus(); };
  }, [onClose]);

  useEffect(() => {
    const mount = host.current;
    if (!mount) return;
    let disposed = false, instance: Player | null = null;
    const win = window as PlayerWindow;
    const iframe = document.createElement("iframe");
    iframe.src = "https://www.youtube.com/embed/" + id + "?autoplay=1&controls=0&rel=0&hl=en&enablejsapi=1&playsinline=1&origin=" + encodeURIComponent(window.location.origin);
    iframe.title = "YouTube video player";
    iframe.allow = "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen";
    iframe.allowFullscreen = true;
    iframe.style.cssText = "display:block;width:100%;height:100%;border:0";
    mount.appendChild(iframe);
    const sync = (p: Player) => {
      if (disposed) return;
      try {
        const total = p.getDuration(), time = p.getCurrentTime(), state = p.getPlayerState();
        if (Number.isFinite(total) && total > 0) setDuration(total);
        if (Number.isFinite(time)) setElapsed(time);
        const v = p.getVolume(); if (Number.isFinite(v)) setVolume(v);
        setMuted(p.isMuted()); setPlaying(state === 1);
        setStatus(state === 1 ? "Playing" : state === 2 ? "Paused" : state === 3 ? "Buffering…" : state === 0 ? "Finished" : "Ready");
      } catch { /* The next sync will retry; YouTube's own playback surface remains accessible. */ }
    };
    const init = () => {
      if (disposed || instance || !win.YT?.Player) return;
      try {
        instance = new win.YT.Player(iframe, { events: {
          onReady: ({ target }) => { if (!disposed) { player.current = target; setReady(true); sync(target); } },
          onStateChange: ({ target }) => sync(target),
          onError: () => { if (!disposed) { setFailed(true); setStatus("Video unavailable — open on YouTube"); } }
        } });
      } catch { if (!disposed) setStatus("Playback controls unavailable — open on YouTube"); }
    };
    if (!win.YT?.Player && !document.querySelector('script[src="https://www.youtube.com/iframe_api"]')) {
      const script = document.createElement("script"); script.src = "https://www.youtube.com/iframe_api"; script.async = true; document.head.appendChild(script);
    }
    init();
    const loading = window.setInterval(init, 200);
    const timer = window.setInterval(() => { if (player.current) sync(player.current); }, 300);
    const timeout = window.setTimeout(() => { window.clearInterval(loading); if (!player.current && !disposed) setStatus("Playback controls unavailable — open on YouTube"); }, 12000);
    return () => { disposed = true; window.clearInterval(loading); window.clearInterval(timer); window.clearTimeout(timeout); player.current = null; try { instance?.destroy(); } catch {} mount.replaceChildren(); };
  }, [id]);

  const toggle = () => { const p = player.current; if (!p) return; if (p.getPlayerState() === 1) p.pauseVideo(); else p.playVideo(); };
  const seek = (seconds: number) => { const next = Math.max(0, Math.min(duration, seconds)); player.current?.seekTo(next, true); setElapsed(next); };
  const stop = () => { player.current?.pauseVideo(); seek(0); };
  const sound = () => { if (!player.current) return; if (muted) player.current.unMute(); else player.current.mute(); setMuted(!muted); };
  const changeVolume = (value: number) => { player.current?.setVolume(value); setVolume(value); if (value > 0 && muted) { player.current?.unMute(); setMuted(false); } };
  const disabled = !ready || failed;

  return <div className="lumi-wmp-overlay" onClick={onClose}>
    <div ref={windowRef} className="lumi-wmp" data-maximized={maximized} data-minimized={minimized}
      role="dialog" aria-modal="true" aria-label={"Windows Media Player — " + title} onClick={event => event.stopPropagation()}>
      <header className="lumi-wmp-titlebar">
        <span className="lumi-wmp-app-icon" aria-hidden="true"><Play size={11} fill="currentColor" /></span>
        <span className="lumi-wmp-window-title">Windows Media Player</span>
        <div className="lumi-wmp-window-buttons">
          <button type="button" title={minimized ? "Restore" : "Minimize"} aria-label={minimized ? "Restore" : "Minimize"} onClick={() => setMinimized(!minimized)}><Minus /></button>
          <button type="button" title={maximized ? "Restore size" : "Maximize"} aria-label={maximized ? "Restore size" : "Maximize"} onClick={() => { setMinimized(false); setMaximized(!maximized); }}>{maximized ? <Minimize2 /> : <Maximize2 />}</button>
          <button ref={closeRef} type="button" className="lumi-wmp-close" title="Close" aria-label="Close video" onClick={onClose}><X /></button>
        </div>
      </header>
      <div className="lumi-wmp-body">
        <nav className="lumi-wmp-menu" aria-label="Player menu">
          <a href={watchUrl} target="_blank" rel="noreferrer" title="Open video on YouTube">File</a>
          <button type="button" onClick={() => setMaximized(!maximized)}>View</button>
          <button type="button" onClick={toggle} disabled={disabled}>Play</button>
          <button type="button" onClick={sound} disabled={disabled}>Tools</button>
          <a href="https://support.google.com/youtube/answer/7631406" target="_blank" rel="noreferrer">Help</a>
        </nav>
        <div className="lumi-wmp-metal"><span>Now Playing</span><span>{channel}</span></div>
        <div className="lumi-wmp-screen" ref={host}/>
        <div className="lumi-wmp-status"><span>{status}</span><span title={title}>{title}</span></div>
        <div className="lumi-wmp-deck">
          <div className="lumi-wmp-timeline">
            <span>{clock(elapsed)}</span>
            <input type="range" aria-label="Seek video" disabled={disabled || !duration} min={0} max={duration || 1} step={.25} value={Math.min(elapsed, duration || 1)} onChange={e => seek(Number(e.target.value))}/>
            <span>{duration ? clock(duration) : "–:––"}</span>
          </div>
          <div className="lumi-wmp-transport">
            <button type="button" className="lumi-wmp-play" title={playing ? "Pause" : "Play"} aria-label={playing ? "Pause" : "Play"} disabled={disabled} onClick={toggle}>{playing ? <Pause fill="currentColor"/> : <Play fill="currentColor"/>}</button>
            <button type="button" title="Stop" aria-label="Stop" disabled={disabled} onClick={stop}><Square fill="currentColor"/></button>
            <button type="button" title="Back 10 seconds" aria-label="Back 10 seconds" disabled={disabled} onClick={() => seek(elapsed - 10)}><SkipBack fill="currentColor"/></button>
            <button type="button" title="Forward 10 seconds" aria-label="Forward 10 seconds" disabled={disabled} onClick={() => seek(elapsed + 10)}><SkipForward fill="currentColor"/></button>
            <button type="button" title={muted ? "Unmute" : "Mute"} aria-label={muted ? "Unmute" : "Mute"} disabled={disabled} onClick={sound}>{muted ? <VolumeX/> : <Volume2/>}</button>
            <input className="lumi-wmp-volume" type="range" aria-label="Volume" disabled={disabled} min={0} max={100} value={muted ? 0 : volume} onChange={e => changeVolume(Number(e.target.value))}/>
            <a className="lumi-wmp-external" href={watchUrl} target="_blank" rel="noreferrer" title="Watch on YouTube" aria-label="Watch on YouTube"><ExternalLink size={14}/></a>
          </div>
        </div>
      </div>
    </div>
  </div>;
}
