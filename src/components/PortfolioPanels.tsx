import { useEffect, useState } from "react";
import { Eye, Heart } from "lucide-react";
import clapper from "@/assets/badges/badge-14.png";
import "./video-filter.css";

const thumbnail = (id: string) => "https://i.ytimg.com/vi/" + id + "/hqdefault.jpg";
const clients = [
  {name:"Paulo Vita Show", id:"UCWwE79E_-in6WnX9qm2oFcw", fallback:"https://cdn.merch.com.br/2025/09/channels4_profile.jpg"},
  {name:"IBella", id:"UCTvoH4HIsLhXolB32NYYJ0A", fallback:thumbnail("mwlofO16JT4")},
  {name:"Vivo Keyd Stars", id:"UCysh67hjMlQoXhX_qikNSXg", fallback:"https://www.google.com/s2/favicons?domain=keydstars.com.br&sz=128"},
  {name:"Webedia", id:"webedia", fallback:"https://logowik.com/content/uploads/images/webedia4177.jpg"},
  {name:"Unspeakable", id:"UC1n_yB_W-FZCbwajZPcs8Jw", fallback:thumbnail("YYcxu1lYuM0")},
  {name:"LimaMosca", id:"UCJjBYhYo-UCzSztbp1WrqZw", fallback:thumbnail("tny8tTJ1Ph0")},
  {name:"Cadres Blox", id:"UCngFcTjxySMBiPeD_VF5tAw", fallback:"https://static.wixstatic.com/media/ee5d2f_1840dfe70ea146179e6d0a3660af3752~mv2.jpg"},
  {name:"INCO25", id:"UCkidMPtKm8zHzqGPv8ttAOg", fallback:thumbnail("m_VeT1QA2nk")},
  {name:"Chica", id:"UCKfFviyQkZMTOIJpxfbESUg", fallback:thumbnail("tU3MHFgzg-s")},
  {name:"Move On Marcas", id:"UCUi7szTaDKgTkPlBgUZJlhw", fallback:"https://www.google.com/s2/favicons?domain=moveonmarcas.com.br&sz=128"},
  {name:"IGN Brasil", id:"UCfg4PAgKIurlvYJRhhukv_g", fallback:"https://www.google.com/s2/favicons?domain=br.ign.com&sz=128"}
];
function ClientAvatar({client,src}:{client:typeof clients[number];src?:string}){
  const [failed,setFailed]=useState<string[]>([]);
  const image=[src,client.fallback].find((url):url is string=>typeof url==="string"&&!failed.includes(url));
  return <div className="lumi-client-avatar">
    {image?<img src={image} alt="" draggable={false} onError={()=>setFailed(old=>[...old,image])}/>:<span>{client.name.split(" ").map(s=>s[0]).join("").slice(0,3)}</span>}
  </div>;
}
export function ClientGrid(){
  const [avatars,setAvatars]=useState<Record<string,string>>({});
  useEffect(()=>{
    const controller=new AbortController();
    fetch("/api/portfolio-clients",{signal:controller.signal})
      .then(r=>r.ok?r.json():null).then(data=>{if(data?.avatars)setAvatars(data.avatars)}).catch(()=>{});
    return ()=>controller.abort();
  },[]);
  return <div className="lumi-client-marquee" aria-label="Clientes">
    <div className="lumi-client-track">
      {[0,1].map(copy=><div key={copy} className="lumi-client-strip" aria-hidden={copy===1?true:undefined}>
        {clients.map(client=><div key={client.id} className="lumi-client-item" tabIndex={copy===0?0:undefined} aria-label={client.name} title={client.name}>
          <ClientAvatar client={client} src={avatars[client.id]}/>
          <span className="lumi-client-name">{client.name}</span>
        </div>)}
      </div>)}
    </div>
  </div>;
}
const compact = new Intl.NumberFormat("en-US",{notation:"compact",maximumFractionDigits:1});
type Stats = {views:number;likes:number|null;partial:boolean};
export function PortfolioStats(){
  const [stats,setStats]=useState<Stats|null>(null);
  const [status,setStatus]=useState<"loading"|"unavailable"|"ready">("loading");
  useEffect(()=>{
    const controller=new AbortController();
    const refresh=()=>fetch("/api/portfolio-stats",{signal:controller.signal})
      .then(r=>r.ok?r.json():null)
      .then(s=>{if(Number.isFinite(s?.views)){setStats(s);setStatus("ready")}else setStatus("unavailable")})
      .catch(()=>{if(!controller.signal.aborted)setStatus("unavailable")});
    refresh();
    const timer=window.setInterval(refresh,3600000);
    return ()=>{controller.abort();window.clearInterval(timer)};
  },[]);
  return <div className="lumi-stats">
    <div className="lumi-stat"><Eye aria-hidden="true" size={17}/><strong title={stats?.views.toLocaleString("pt-BR")}>{stats?compact.format(stats.views):"—"}</strong><span>VIEWS</span></div>
    <img src={clapper} className="lumi-stats-clapper" alt="" />
    <div className="lumi-stat"><Heart aria-hidden="true" size={17}/><strong title={stats?.likes?.toLocaleString("pt-BR")}>{stats?.likes!=null?compact.format(stats.likes):"—"}</strong><span>LIKES</span></div>
    {status!=="ready"&&<small role="status">{status==="loading"?"Carregando…":stats?"Últimos dados disponíveis":"Dados indisponíveis"}</small>}
    {status==="ready"&&stats?.partial&&<small>Dados parciais do YouTube</small>}
  </div>;
}
