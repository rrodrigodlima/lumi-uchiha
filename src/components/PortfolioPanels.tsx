import { useEffect, useState } from "react";
import clapper from "@/assets/badges/badge-14.png";
import { VIDEO_DATA, SHORTS_DATA } from "@/data/videos";

const clients = [
  ["Vivo Keyd Stars","VK","#9552ed"], ["KamiKat","KK","#db496e"],
  ["Engenharia Curiosa","EC","#008f9e"], ["Move On Marcas","MO","#d76220"],
  ["Lanzinho","LZ","#b83da3"], ["UnspeakablePlays","UP","#438634"],
  ["Chica","CH","#4e64d5"], ["IBella","IB","#da478e"]
];

export function ClientGrid() {
  return <div className="grid grid-cols-4 gap-3">
    {clients.map(([name,letters,tone]) =>
      <svg key={name} role="img" aria-label={name} viewBox="0 0 64 64"
        className="w-full transition-transform hover:scale-110" style={{filter:"drop-shadow(0 0 5px #ff409666)"}}>
        <title>{name}</title>
        <circle cx="32" cy="32" r="29" fill="#130f1b" stroke={tone} strokeWidth="2"/>
        <circle cx="32" cy="32" r="25" fill={tone} fillOpacity=".32"/>
        <path d="M10 37L54 20 47 39 14 45Z" fill={tone}/>
        <text x="32" y="41" fill="white" textAnchor="middle" fontFamily="Georgia,serif" fontSize="23" fontWeight="bold" fontStyle="italic">{letters}</text>
        <path fill="#fff" d="M41 7l2 5 5 2-5 2-2 5-2-5-5-2 5-2Z"/>
      </svg>)}
  </div>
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
