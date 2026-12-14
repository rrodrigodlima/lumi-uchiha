import { useEffect, useRef, useState } from "react";
import type { CSSProperties } from "react";
import { Heart, Pause, Play, Repeat, Rewind, FastForward, SkipBack, Volume2, VolumeX } from "lucide-react";
const albumCover = "https://image-cdn-ak.spotifycdn.com/image/ab67616d00001e0233c52ca8309741c6999ca742";

const MUSIC_ID = "3vDetD8cW_o";
type Player = {
  playVideo():void; pauseVideo():void; seekTo(seconds:number,allowSeekAhead:boolean):void;
  getDuration():number; getCurrentTime():number; getPlayerState():number;
  mute():void; unMute():void; destroy():void;
};
type YTWindow = Window & { YT?: {Player: new (element:HTMLElement, options:{
  videoId:string; width:string; height:string; playerVars:Record<string,string|number>;
  events:{onReady:(event:{target:Player})=>void;onStateChange:(event:{data:number;target:Player})=>void;onError:()=>void}
})=>Player} };
const clock = (seconds:number) => {
  const value=Math.max(0,Math.floor(Number.isFinite(seconds)?seconds:0));
  return Math.floor(value/60)+":"+String(value%60).padStart(2,"0");
};
const heights=[4,9,12,7,10,5,8,12,6,9,11,5];

export const ProfileSong = () => {
  const host=useRef<HTMLDivElement>(null);
  const player=useRef<Player|null>(null);
  const repeatRef=useRef(true);
  const [ready,setReady]=useState(false);
  const [playing,setPlaying]=useState(false);
  const [elapsed,setElapsed]=useState(0);
  const [duration,setDuration]=useState(0);
  const [repeat,setRepeat]=useState(true);
  const [muted,setMuted]=useState(false);
  const [favorite,setFavorite]=useState(()=>{try{return localStorage.getItem("lumi-song-favorite")==="1"}catch{return false}});
  const [error,setError]=useState(false);

  useEffect(()=>{
    const win=window as YTWindow;
    let disposed=false,instance:Player|null=null;
    const mount=host.current;
    if(!mount)return;
    const target=document.createElement("div");
    mount.appendChild(target);
    const sync=(p:Player)=>{
      if(disposed)return;
      try{
        const total=p.getDuration(),time=p.getCurrentTime();
        if(Number.isFinite(total)&&total>0)setDuration(total);
        if(Number.isFinite(time))setElapsed(Math.max(0,time));
        setPlaying(p.getPlayerState()===1);
      }catch{}
    };
    const init=()=>{
      if(disposed||instance||!win.YT?.Player)return;
      try{
        instance=new win.YT.Player(target,{
          videoId:MUSIC_ID,width:"200",height:"200",
          playerVars:{autoplay:0,playsinline:1,origin:window.location.origin},
          events:{
            onReady:({target:p})=>{if(disposed)return;player.current=p;setReady(true);sync(p)},
            onStateChange:({data,target:p})=>{
              if(disposed)return;
              sync(p);
              if(data===0&&repeatRef.current){p.seekTo(0,true);p.playVideo()}
            },
            onError:()=>{if(!disposed){setPlaying(false);setError(true)}}
          }
        });
      }catch{if(!disposed)setError(true)}
    };
    if(!win.YT?.Player&&!document.querySelector('script[src="https://www.youtube.com/iframe_api"]')){
      const script=document.createElement("script");script.src="https://www.youtube.com/iframe_api";script.async=true;document.head.appendChild(script);
    }
    init();
    const loading=window.setInterval(init,150);
    const timeout=window.setTimeout(()=>{if(!instance&&!disposed)setError(true);window.clearInterval(loading)},15000);
    const timer=window.setInterval(()=>{if(player.current)sync(player.current)},250);
    return ()=>{
      disposed=true;window.clearInterval(loading);window.clearInterval(timer);window.clearTimeout(timeout);
      player.current=null;
      try{instance?.destroy()}catch{}
      if(mount.contains(target))target.remove();
    };
  },[]);

  const toggle=()=>{const p=player.current;if(!p)return;setError(false);if(p.getPlayerState()===1)p.pauseVideo();else p.playVideo()};
  const seek=(value:number)=>{if(!player.current)return;const next=Math.min(duration||0,Math.max(0,value));player.current.seekTo(next,true);setElapsed(next)};
  const jump=(delta:number)=>seek((player.current?.getCurrentTime()??elapsed)+delta);
  const toggleRepeat=()=>{repeatRef.current=!repeat;setRepeat(!repeat)};
  const toggleMute=()=>{const p=player.current;if(!p)return;if(muted)p.unMute();else p.mute();setMuted(!muted)};
  const toggleFavorite=()=>{const next=!favorite;setFavorite(next);try{localStorage.setItem("lumi-song-favorite",next?"1":"0")}catch{}};
  const disabled=!ready||error;
  return <div className="lumi-retro-player">
    <style>{`
      .lumi-retro-player{position:relative;width:100%;min-width:0;padding:9px;border-radius:16px;border:1px solid #f99dcb88;background:linear-gradient(155deg,#78606f 0%,#3d2738 15%,#1a151c 47%,#0f0b12 69%,#4d2a43 100%);box-shadow:inset 0 1px 1px #ffffff55,inset 0 -2px 4px #000b,0 3px 12px #0009,0 0 13px hsl(var(--hot-pink) / .25);color:#ffe7f4}
      .lumi-retro-display{border:1px solid #ff9fd499;border-radius:9px;padding:8px 8px 6px;min-width:0;background:radial-gradient(ellipse at 25% 5%,#79274e88,transparent 75%),linear-gradient(155deg,#372432,#20151f 60%,#291b28);box-shadow:inset 0 2px 8px #0009,0 1px 0 #ffb2d233;position:relative;overflow:hidden}
      .lumi-retro-display::after{content:"";position:absolute;inset:0;pointer-events:none;background:repeating-linear-gradient(0deg,transparent 0 3px,#00000014 3px 4px);opacity:.55}
      .lumi-retro-info{display:grid;grid-template-columns:34px minmax(0,1fr) 42px;align-items:center;gap:6px;position:relative;z-index:1;min-height:36px}
      .lumi-retro-cover{width:34px;height:34px;object-fit:cover;border:1px solid #ff91c666;border-radius:2px;box-shadow:0 0 5px #ff439955}
      .lumi-retro-title{font:700 italic 13px/1.15 Georgia,serif;color:#fff4fa;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;text-shadow:0 0 7px #ff95ce}
      .lumi-retro-artist{font:700 9px/1.3 Georgia,serif;color:#efb9d5;margin-top:3px}
      .lumi-retro-eq{height:34px;display:flex;align-items:flex-end;gap:1px;justify-content:flex-end;overflow:hidden;filter:drop-shadow(0 0 2px #ff5bad55)}
      .lumi-retro-eq i{width:3px;max-height:100%;flex:1 1 0;background:repeating-linear-gradient(to top,#ff78bd 0 2px,transparent 2px 3px);height:calc(var(--level) * 2.5px);transform-origin:bottom;opacity:.7}
      .lumi-retro-eq[data-playing=true] i{animation:lumi-music-meter .72s steps(7,end) infinite alternate;animation-delay:var(--delay);opacity:1}
      @keyframes lumi-music-meter{0%{transform:scaleY(.22)}50%{transform:scaleY(.9)}100%{transform:scaleY(.45)}}
      .lumi-retro-progress{position:relative;z-index:1;margin-top:9px}
      .lumi-retro-range{display:block;width:100%;height:12px;margin:0;appearance:none;-webkit-appearance:none;background:transparent;cursor:pointer;accent-color:#ff81c4}
      .lumi-retro-range::-webkit-slider-runnable-track{height:3px;border-radius:1px;background:linear-gradient(to right,#ff82c3 var(--progress),#95708066 var(--progress))}
      .lumi-retro-range::-moz-range-track{height:3px;background:#95708066}
      .lumi-retro-range::-moz-range-progress{height:3px;background:#ff82c3}
      .lumi-retro-range::-webkit-slider-thumb{appearance:none;-webkit-appearance:none;width:8px;height:10px;border-radius:1px;margin-top:-3.5px;background:#ffd5ed;box-shadow:0 0 6px #ff4299}
      .lumi-retro-range::-moz-range-thumb{width:8px;height:10px;border:0;border-radius:1px;background:#ffd5ed}
      .lumi-retro-times{display:flex;justify-content:space-between;margin-top:2px;font:700 10px/1.2 ui-monospace,monospace;font-variant-numeric:tabular-nums;color:#f9cce5}
      .lumi-retro-controls{display:flex;align-items:center;justify-content:space-between;gap:3px;margin-top:9px}
      .lumi-retro-grille{width:12px;min-width:7px;height:27px;flex:0 1 12px;background:radial-gradient(circle,#08050b 0 1px,#d897bd44 1.2px,transparent 1.6px) 0 0/4px 4px;opacity:.9}
      .lumi-retro-btn{display:grid;place-items:center;flex:1 1 0;min-width:0;max-width:32px;aspect-ratio:1;border-radius:50%;border:1px solid #b981a4a0;background:linear-gradient(155deg,#b596ac 0%,#6e5365 20%,#2c202d 54%,#1b141d 72%,#7e4e70);box-shadow:inset 0 1px 1px #ffffff66,inset 0 -1px 2px #0009,0 2px 3px #0008;color:#fff1fa;cursor:pointer;transition:filter .16s,transform .16s}
      .lumi-retro-btn svg{width:12px;height:12px;max-width:62%}
      .lumi-retro-btn:hover:not(:disabled){filter:brightness(1.22);box-shadow:0 0 8px #ff62b499,inset 0 1px #ffffff88}
      .lumi-retro-btn:active:not(:disabled){transform:scale(.93)}
      .lumi-retro-btn[aria-pressed=true]{color:#ff99ce;filter:drop-shadow(0 0 3px #ff519c77)}
      .lumi-retro-btn:focus-visible,.lumi-retro-range:focus-visible{outline:2px solid #ffb4de;outline-offset:2px}
      .lumi-retro-btn:disabled{opacity:.45;cursor:default}
      .lumi-retro-btn.main{flex:1.2 1 0;max-width:36px;border-color:#ffa6d5;background:linear-gradient(155deg,#ffb7e0,#e82d91 48%,#a90e59 75%,#f26db9);color:white;box-shadow:inset 0 1px 1px #fff8,0 0 9px #ff409988}
      .lumi-retro-btn.main svg{width:15px;height:15px;fill:currentColor}
      .lumi-retro-status{font:10px Georgia,serif;color:#f8c9e1;margin-top:6px;text-align:center}
      @media(prefers-reduced-motion:reduce){.lumi-retro-eq i{animation:none!important}.lumi-retro-btn{transition:none}}
    `}</style>
    <div className="lumi-retro-display">
      <div className="lumi-retro-info">
        <img className="lumi-retro-cover" src={albumCover} alt="Capa do álbum"/>
        <div className="min-w-0">
          <div className="lumi-retro-title" title="Gunslinger">Gunslinger</div>
          <div className="lumi-retro-artist">Avenged Sevenfold</div>
        </div>
        <div className="lumi-retro-eq" data-playing={playing} aria-hidden="true">
          {heights.map((height,i)=><i key={i} style={{"--level":height,"--delay":(-i*.12)+"s"} as CSSProperties}/>)}
        </div>
      </div>
      <div className="lumi-retro-progress">
        <input type="range" min="0" max={duration||1} step=".25" value={Math.min(elapsed,duration||1)}
          disabled={disabled||!duration} onChange={e=>seek(Number(e.target.value))} className="lumi-retro-range"
          aria-label="Posição da música" style={{"--progress":(duration?Math.min(100,elapsed/duration*100):0)+"%"} as CSSProperties}/>
        <div className="lumi-retro-times"><span>{clock(elapsed)}</span><span>{duration?clock(duration):"–:––"}</span></div>
      </div>
    </div>
    <div className="lumi-retro-controls">
      <span className="lumi-retro-grille" aria-hidden="true"/>
      <button type="button" className="lumi-retro-btn" title="Repetir" aria-label="Repetir música" aria-pressed={repeat} onClick={toggleRepeat}><Repeat/></button>
      <button type="button" className="lumi-retro-btn" disabled={disabled} title="Reiniciar" aria-label="Reiniciar música" onClick={()=>seek(0)}><SkipBack/></button>
      <button type="button" className="lumi-retro-btn" disabled={disabled} title="Voltar 10 segundos" aria-label="Voltar 10 segundos" onClick={()=>jump(-10)}><Rewind/></button>
      <button type="button" className="lumi-retro-btn main" disabled={disabled} title={playing?"Pausar":"Tocar"} aria-label={playing?"Pausar":"Tocar"} onClick={toggle}>{playing?<Pause/>:<Play/>}</button>
      <button type="button" className="lumi-retro-btn" disabled={disabled} title="Avançar 10 segundos" aria-label="Avançar 10 segundos" onClick={()=>jump(10)}><FastForward/></button>
      <button type="button" className="lumi-retro-btn" disabled={disabled} title={muted?"Ativar som":"Silenciar"} aria-label={muted?"Ativar som":"Silenciar"} aria-pressed={muted} onClick={toggleMute}>{muted?<VolumeX/>:<Volume2/>}</button>
      <button type="button" className="lumi-retro-btn" title="Favoritar" aria-label="Favoritar música" aria-pressed={favorite} onClick={toggleFavorite}><Heart fill={favorite?"currentColor":"none"}/></button>
      <span className="lumi-retro-grille" aria-hidden="true"/>
    </div>
    {!ready&&!error&&<p className="lumi-retro-status" role="status">Conectando ao YouTube…</p>}
    {error&&<p className="lumi-retro-status" role="status">Música indisponível. <a href={"https://www.youtube.com/watch?v="+MUSIC_ID} target="_blank" rel="noreferrer" className="underline">Ouvir no YouTube</a></p>}
    <div ref={host} className="hidden" aria-hidden="true"/>
  </div>;
};
