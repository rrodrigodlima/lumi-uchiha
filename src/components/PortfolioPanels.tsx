import { useEffect, useId, useState } from "react";
import clapper from "@/assets/badges/badge-14.png";
import { VIDEO_DATA, SHORTS_DATA } from "@/data/videos";

const clients = [
  {id:"paulo",name:"Paulo Vita Show",letters:"PV",tone:"#b83da3"},
  {id:"ibella",name:"IBella",letters:"IB",tone:"#da478e"},
  {id:"keyd",name:"Vivo Keyd Stars",letters:"VK",tone:"#9552ed"},
  {id:"webedia",name:"Webedia",letters:"W",tone:"#008f9e"},
  {id:"unspeakable",name:"UnspeakablePlays",letters:"UP",tone:"#438634"},
  {id:"lima",name:"LimaMosca",letters:"LM",tone:"#d76220"},
  {id:"cadres",name:"Cadres Blox",letters:"CB",tone:"#9552ed"},
  {id:"inco",name:"INCO25",letters:"IC",tone:"#008f9e"},
  {id:"chica",name:"Chica",letters:"CH",tone:"#4e64d5"},
  {id:"moveon",name:"Move On Marcas",letters:"MO",tone:"#d76220"},
  {id:"ign",name:"IGN Brasil",letters:"IGN",tone:"#db496e"},
];
type Client = typeof clients[number];

function ClientSphere({client,avatar,duplicate}:{client:Client;avatar?:string;duplicate:boolean}) {
  const {name,letters,tone}=client;
  const clipId=useId();
  const [failed,setFailed]=useState(false);
  const showPhoto=!!avatar&&!failed;
  return <div className="lumi-client-sphere" title={name} aria-label={duplicate?undefined:name}
    role={duplicate?undefined:"img"} tabIndex={duplicate?undefined:0}>
    <svg aria-hidden="true" viewBox="0 0 64 64"
      className="w-full transition-transform hover:scale-110"
      style={{filter:"drop-shadow(0 0 5px #ff409666)"}}>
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

export function ClientGrid() {
  const [avatars,setAvatars]=useState<Record<string,string>>({});
  useEffect(()=>{
    const controller=new AbortController();
    fetch("/api/portfolio-clients",{signal:controller.signal})
      .then(r=>r.ok?r.json():null)
      .then(data=>{if(data?.avatars)setAvatars(data.avatars)})
      .catch(()=>{});
    return ()=>controller.abort();
  },[]);
  return <div className="lumi-client-carousel" aria-label="Clientes">
    <style>{`
      .lumi-client-carousel{min-width:0;width:100%;container-type:inline-size;display:grid;gap:12px}
      .lumi-client-row{min-width:0;overflow:hidden;padding:4px 0}
      .lumi-client-track{display:flex;width:max-content;animation:lumi-clients-slide var(--lumi-duration) linear infinite}
      .lumi-client-row:first-of-type .lumi-client-track{animation-direction:reverse}
      .lumi-client-group{display:flex;flex:none;align-items:center;gap:12px;padding-right:12px}
      .lumi-client-sphere{position:relative;flex:none;width:calc((100cqw - 36px)/4);min-width:40px;outline:none}
      .lumi-client-sphere svg{display:block}
      .lumi-client-tooltip{position:absolute;z-index:2;bottom:6%;left:0;right:0;padding:3px 2px;text-align:center;color:white;font:italic bold 10px/1.1 Georgia,serif;background:#130f1be8;border-radius:5px;opacity:0;pointer-events:none;overflow-wrap:anywhere}
      .lumi-client-sphere:hover .lumi-client-tooltip,.lumi-client-sphere:focus-visible .lumi-client-tooltip,.lumi-client-sphere:focus .lumi-client-tooltip{opacity:1}
      .lumi-client-row:hover .lumi-client-track,.lumi-client-row:focus-within .lumi-client-track{animation-play-state:paused}
      @keyframes lumi-clients-slide{from{transform:translateX(0)}to{transform:translateX(-50%)}}
      @media(prefers-reduced-motion:reduce){.lumi-client-row{overflow-x:auto}.lumi-client-track{animation:none}.lumi-client-group[aria-hidden=true]{display:none}}
    `}</style>
    {[clients.slice(0,6),clients.slice(6)].map((row,index)=>
      <div key={index} className="lumi-client-row" style={{["--lumi-duration" as string]:row.length*5+"s"}}>
        <div className="lumi-client-track" style={{animationDirection:index===0?"reverse":"normal"}}>
          {[0,1].map(copy=><div key={copy} className="lumi-client-group" aria-hidden={copy===1?true:undefined}>
            {row.map(client=><ClientSphere key={client.id} client={client} avatar={avatars[client.id]} duplicate={copy===1}/>)}
          </div>)}
        </div>
      </div>)}
  </div>;
}
const ids = (items: {id:string;hidden?:boolean}[]) => new Set(items.filter(v=>!v.hidden).map(v=>v.id));
const compact = new Intl.NumberFormat("en-US",{notation:"compact",maximumFractionDigits:2});
type Stats = {views:number;likes:number|null;partial:boolean};
export function PortfolioStats(){
  const [stats,setStats]=useState<Stats|null>(null);
  useEffect(()=>{
    const controller=new AbortController();
    fetch("/api/portfolio-stats",{signal:controller.signal})
      .then(r=>r.ok?r.json():null)
      .then(s=>{if(Number.isFinite(s?.views))setStats(s)})
      .catch(()=>{});
    return ()=>controller.abort();
  },[]);
  return <div className="flex items-center justify-center gap-4 py-1">
    <img src={clapper} alt="" className="w-14 h-14 object-contain" style={{imageRendering:"pixelated",filter:"drop-shadow(0 0 6px #ff429777)"}}/>
    <div className="font-serif italic font-bold text-white" style={{textShadow:"0 0 9px #ffffff66"}}>
      <div className="text-base">{stats ? compact.format(stats.views)+" Views" : ids(VIDEO_DATA).size+" Vídeos"}</div>
      <div className="text-sm text-pink-100">{stats ? stats.likes===null?"Likes indisponíveis":compact.format(stats.likes)+" Likes" : ids(SHORTS_DATA).size+" Shorts"}</div>
      {stats?.partial && <small>Dados parciais</small>}
    </div>
  </div>
}
