import { useEffect, useId, useRef, useState } from "react";
import type { PointerEvent as ReactPointerEvent } from "react";
import clapper from "@/assets/badges/badge-14.png";
import catalog from "@/data/catalogo.json";

const clients = [
  {id:"paulo",name:"Paulo Vita Show",letters:"PV",tone:"#b83da3"},
  {id:"ibella",name:"IBella",letters:"IB",tone:"#da478e"},
  {id:"soybella",name:"SoyBella",letters:"SB",tone:"#d95d9b"},
  {id:"keyd",name:"Vivo Keyd Stars",letters:"VK",tone:"#a86aff"},
  {id:"webedia",name:"Webedia",letters:"W",tone:"#008f9e"},
  {id:"unspeakable",name:"UnspeakablePlays",letters:"UP",tone:"#438634"},
  {id:"lima",name:"LimaMosca",letters:"LM",tone:"#d76220"},
  {id:"cadres",name:"Cadres Blox",letters:"CB",tone:"#9552ed"},
  {id:"cadresMinecraft",name:"Cadres Minecraft",letters:"CM",tone:"#55a85b"},
  {id:"inco",name:"INCO25",letters:"IC",tone:"#008f9e"},
  {id:"chica",name:"Chica",letters:"CH",tone:"#4e64d5"},
  {id:"moveon",name:"Move On Marcas",letters:"MO",tone:"#d76220"},
  {id:"ign",name:"IGN Brasil",letters:"IGN",tone:"#ed2339"},
];
type Client = typeof clients[number];

// Sample the official profile image when its CDN permits canvas access.
// Keep the channel theme as a safe fallback for unavailable or neutral images.
function avatarTone(url:string):Promise<string|null> {
  return new Promise(resolve=>{
    const image=new Image();
    const timer=window.setTimeout(()=>resolve(null),3500);
    const finish=(tone:string|null)=>{window.clearTimeout(timer);resolve(tone)};
    image.crossOrigin="anonymous";
    image.onerror=()=>finish(null);
    image.onload=()=>{
      try{
        const canvas=document.createElement("canvas");
        canvas.width=canvas.height=32;
        const ctx=canvas.getContext("2d",{willReadFrequently:true});
        if(!ctx)return finish(null);
        ctx.drawImage(image,0,0,32,32);
        const data=ctx.getImageData(0,0,32,32).data;
        const bins=Array.from({length:24},()=>({weight:0,r:0,g:0,b:0}));
        for(let i=0;i<data.length;i+=4){
          const x=(i/4)%32-15.5,y=Math.floor(i/128)-15.5;
          if(x*x+y*y>225||data[i+3]<200)continue;
          const r=data[i]/255,g=data[i+1]/255,b=data[i+2]/255;
          const max=Math.max(r,g,b),min=Math.min(r,g,b),delta=max-min;
          if(max<.25||delta<.15)continue;
          const saturation=delta/max;
          if(saturation<.28)continue;
          const hue=((max===r?(g-b)/delta:max===g?2+(b-r)/delta:4+(r-g)/delta)*60+360)%360;
          const bin=bins[Math.floor(hue/15)%24],weight=saturation*saturation*max;
          bin.weight+=weight;bin.r+=r*weight;bin.g+=g*weight;bin.b+=b*weight;
        }
        const best=bins.reduce((a,b)=>b.weight>a.weight?b:a);
        if(best.weight<8)return finish(null);
        const rgb=[best.r,best.g,best.b].map(n=>n/best.weight);
        const peak=Math.max(...rgb);
        const scale=Math.max(1,.82/peak);
        finish("#"+rgb.map(n=>Math.round(Math.min(1,n*scale)*255).toString(16).padStart(2,"0")).join(""));
      }catch{finish(null)}
    };
    image.src=url;
  });
}

function ClientSphere({client,avatar,duplicate,color}:{client:Client;avatar?:string;duplicate:boolean;color?:string}) {
  const {name,letters}=client;
  const tone=color||client.tone;
  const clipId=useId();
  const [failed,setFailed]=useState(false);
  const showPhoto=!!avatar&&!failed;
  return <div className="lumi-client-sphere" title={name} aria-label={duplicate?undefined:name}
    role={duplicate?undefined:"img"} tabIndex={duplicate?undefined:0}>
    <svg aria-hidden="true" viewBox="0 0 64 64"
      className="w-full transition-transform hover:scale-110"
      style={{filter:"drop-shadow(0 0 6px hsl(var(--hot-pink) / 0.75))"}}>
      <defs><clipPath id={clipId}><circle cx="32" cy="32" r="25"/></clipPath></defs>
      <circle cx="32" cy="32" r="29" fill="#130f1b" stroke={tone} strokeWidth="2"/>
      <circle cx="32" cy="32" r="25" fill={tone} fillOpacity=".32"/>
      {showPhoto?<image href={avatar} x="7" y="7" width="50" height="50"
        preserveAspectRatio="xMidYMid slice" clipPath={`url(#${clipId})`} onError={()=>setFailed(true)}/>
      :<>
        <path d="M10 37L54 20 47 39 14 45Z" fill={tone}/>
        <text x="32" y="41" fill="white" textAnchor="middle" fontFamily="Georgia,serif" fontSize={letters.length>2?"17":"23"} fontWeight="bold" fontStyle="italic">{letters}</text>
      </>}
      <path fill="#fff" d="M41 7l2 5 5 2-5 2-2 5-2-5-5-2 5-2Z"/>
    </svg>
    <span className="lumi-client-tooltip" aria-hidden="true">{name}</span>
  </div>;
}

function ClientRow({clients:row,avatars,colors,direction}:{clients:Client[];avatars:Record<string,string>;colors:Record<string,string>;direction:1|-1}) {
  const viewport=useRef<HTMLDivElement>(null);
  const track=useRef<HTMLDivElement>(null);
  const group=useRef<HTMLDivElement>(null);
  const position=useRef(0);
  const width=useRef(0);
  const hovered=useRef(false);
  const keyboardFocus=useRef(false);
  const drag=useRef<{id:number;x:number}|null>(null);
  const [dragging,setDragging]=useState(false);
  const paint=(delta=0)=>{
    const span=width.current;
    if(!span||!track.current)return;
    position.current=((position.current+delta)%span+span)%span;
    track.current.style.transform="translate3d("+(-position.current)+"px,0,0)";
  };
  useEffect(()=>{
    const motion=window.matchMedia("(prefers-reduced-motion: reduce)");
    const measure=()=>{
      const previous=width.current;
      width.current=group.current?.getBoundingClientRect().width||0;
      if(previous&&width.current)position.current=position.current/previous*width.current;
      paint();
    };
    measure();
    const observer=new ResizeObserver(measure);
    if(group.current)observer.observe(group.current);
    let frame=0,last=0;
    const step=(now:number)=>{
      const elapsed=last?Math.min(now-last,50):0;
      last=now;
      if(!motion.matches&&!hovered.current&&!keyboardFocus.current&&!drag.current){
        paint(direction*width.current*elapsed/(row.length*5000));
      }
      frame=requestAnimationFrame(step);
    };
    frame=requestAnimationFrame(step);
    return ()=>{cancelAnimationFrame(frame);observer.disconnect()};
  },[direction,row.length]);
  const down=(event:ReactPointerEvent<HTMLDivElement>)=>{
    if(!event.isPrimary||(event.pointerType==="mouse"&&event.button!==0))return;
    drag.current={id:event.pointerId,x:event.clientX};
    setDragging(true);
    if(event.pointerType==="mouse")event.preventDefault();
    event.currentTarget.setPointerCapture(event.pointerId);
  };
  const move=(event:ReactPointerEvent<HTMLDivElement>)=>{
    if(drag.current?.id!==event.pointerId)return;
    const delta=event.clientX-drag.current.x;
    drag.current.x=event.clientX;
    paint(-delta);
  };
  const end=(event:ReactPointerEvent<HTMLDivElement>)=>{
    if(drag.current?.id!==event.pointerId)return;
    drag.current=null;
    setDragging(false);
    if(event.currentTarget.hasPointerCapture(event.pointerId))event.currentTarget.releasePointerCapture(event.pointerId);
  };
  return <div ref={viewport} className="lumi-client-row" data-dragging={dragging}
    tabIndex={0} aria-label={direction===-1?"Clients, upper row. Use arrow keys to navigate.":"Clients, lower row. Use arrow keys to navigate."}
    onPointerEnter={event=>{if(event.pointerType==="mouse"||event.pointerType==="pen")hovered.current=true}}
    onPointerLeave={()=>{hovered.current=false}}
    onPointerDown={down} onPointerMove={move} onPointerUp={end} onPointerCancel={end} onLostPointerCapture={end}
    onDragStart={event=>event.preventDefault()}
    onFocus={event=>{
      keyboardFocus.current=event.target.matches(":focus-visible");
      if(keyboardFocus.current&&event.target!==event.currentTarget){
        const outer=event.currentTarget.getBoundingClientRect(),inner=event.target.getBoundingClientRect();
        if(inner.left<outer.left||inner.right>outer.right){
          paint(inner.left-outer.left);
          event.currentTarget.scrollLeft=0;
        }
      }
    }}
    onBlur={event=>{if(!event.currentTarget.contains(event.relatedTarget))keyboardFocus.current=false}}
    onKeyDown={event=>{
      if(event.key==="ArrowLeft"||event.key==="ArrowRight"){
        event.preventDefault();
        paint((event.key==="ArrowRight"?1:-1)*width.current/row.length);
      }
    }}>
    <div ref={track} className="lumi-client-track">
      {[0,1].map(copy=><div key={copy} ref={copy===0?group:undefined} className="lumi-client-group" aria-hidden={copy===1?true:undefined}>
        {row.map(client=><ClientSphere key={client.id} client={client} avatar={avatars[client.id]} color={colors[client.id]} duplicate={copy===1}/>)}
      </div>)}
    </div>
  </div>;
}
export function ClientGrid() {
  const [avatars,setAvatars]=useState<Record<string,string>>({});
  const [colors,setColors]=useState<Record<string,string>>({});
  useEffect(()=>{
    const controller=new AbortController();
    fetch("/api/portfolio-clients",{signal:controller.signal})
      .then(r=>r.ok?r.json():null)
      .then(data=>{if(data?.avatars)setAvatars(data.avatars)})
      .catch(()=>{});
    return ()=>controller.abort();
  },[]);
  useEffect(()=>{
    let active=true;
    Promise.all(Object.entries(avatars).map(async ([id,url])=>[id,await avatarTone(url)] as const))
      .then(entries=>{
        if(!active)return;
        const tones:Record<string,string>={};
        for(const [id,tone] of entries)if(tone&&id!=="keyd"&&id!=="ign")tones[id]=tone;
        setColors(tones);
      });
    return ()=>{active=false};
  },[avatars]);
  return <div className="lumi-client-carousel" aria-label="Clients">
    <style>{`
      .lumi-client-carousel{min-width:0;width:100%;container-type:inline-size;display:grid;gap:4px}
      .lumi-client-row{min-width:0;overflow:hidden;margin-inline:-8px;padding:12px 8px;cursor:grab;touch-action:pan-y;user-select:none;-webkit-user-select:none;-webkit-mask-image:linear-gradient(to right,transparent 0,#000 16px,#000 calc(100% - 16px),transparent 100%);mask-image:linear-gradient(to right,transparent 0,#000 16px,#000 calc(100% - 16px),transparent 100%)}
      .lumi-client-row[data-dragging=true]{cursor:grabbing}
      .lumi-client-row:focus-visible{outline:1px solid hsl(var(--hot-pink) / .65);outline-offset:2px}
      .lumi-client-track{display:flex;width:max-content;will-change:transform}
      .lumi-client-group{display:flex;flex:none;align-items:center;gap:12px;padding-right:12px}
      .lumi-client-sphere{position:relative;flex:none;width:calc((100cqw - 36px)/4);min-width:40px;outline:none;cursor:inherit}
      .lumi-client-sphere svg{display:block;overflow:visible;pointer-events:none}
      .lumi-client-tooltip{position:absolute;z-index:2;bottom:6%;left:0;right:0;padding:3px 2px;text-align:center;color:white;font:italic bold 10px/1.1 Georgia,serif;background:#130f1be8;border-radius:5px;opacity:0;pointer-events:none;overflow-wrap:anywhere}
      .lumi-client-sphere:hover .lumi-client-tooltip,.lumi-client-sphere:focus-visible .lumi-client-tooltip{opacity:1}
      .lumi-client-row[data-dragging=true] .lumi-client-tooltip{opacity:0}
      .lumi-client-row[data-dragging=true] .lumi-client-sphere svg{transform:none}
      @media(prefers-reduced-motion:reduce){.lumi-client-sphere svg{transition:none}}
    `}</style>
    <ClientRow clients={clients.slice(0,6)} avatars={avatars} colors={colors} direction={-1}/>
    <ClientRow clients={clients.slice(6)} avatars={avatars} colors={colors} direction={1}/>
  </div>;
}
const compact = new Intl.NumberFormat("en-US",{notation:"compact",maximumFractionDigits:2});
type Stats = {views:number;likes:number|null;partial:boolean};
function portfolioCatalogVersion(){
  const ids=[...new Set([...catalog.videos,...catalog.shorts].filter(v=>!v.hidden || v.includeInStats===true).map(v=>v.id))];
  let hash=2166136261;
  for(const char of ids.join("|")){hash^=char.charCodeAt(0);hash=Math.imul(hash,16777619)}
  return (hash>>>0).toString(16);
}
export function PortfolioStats(){
  const [stats,setStats]=useState<Stats|null>(null);
  useEffect(()=>{
    const controller=new AbortController();
    let active=true;
    const refresh=async()=>{
      try{
        const version=portfolioCatalogVersion();
        const response=await fetch("/api/portfolio-stats?v="+version,{signal:controller.signal});
        if(!response.ok)return;
        const data=await response.json();
        if(active&&Number.isFinite(data?.views))setStats(data);
      }catch(error){
        if((error as Error)?.name!=="AbortError")console.warn("Portfolio stats refresh failed",error);
      }
    };
    void refresh();
    return ()=>{active=false;controller.abort()};
  },[]);
  return <div className="flex items-center justify-center gap-5 sm:gap-6 px-2 py-3">
    <img src={clapper} alt="" className="w-14 h-14 object-contain shrink-0" style={{imageRendering:"pixelated",filter:"drop-shadow(0 0 6px #ff429777)"}}/>
    <div className="flex min-w-0 flex-col items-start gap-1.5 text-left font-serif italic font-bold text-white leading-tight" style={{textShadow:"0 0 9px #ffffff66"}}>
      <div className="text-[20px] leading-tight whitespace-nowrap">{stats ? compact.format(stats.views)+" Views" : "— Views"}</div>
      <div className="text-[14px] leading-tight text-pink-100">{stats?.likes!=null?compact.format(stats.likes)+" Likes": "— Likes"}</div>
      {stats?.partial && <small>Partial data</small>}
    </div>
  </div>
}
