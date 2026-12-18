import { readFileSync } from "node:fs";
const catalog=JSON.parse(readFileSync(new URL("../src/data/catalogo.json",import.meta.url),"utf8"));
const pending=[...new Set(catalog.videos.filter(v=>v.pendingMetadata&&!v.hidden).map(v=>v.id))];
const normalize=value=>String(value||"").normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase();
function tagsFor(title,channel){
  const t=normalize(title),c=normalize(channel).replace(/[^a-z0-9]/g,"");
  if(c.includes("saninplay"))return ["gaming","gta6"];
  if(c.includes("engenhariacuriosa"))return ["engineering","documentary"];
  if(c.includes("paulovitashow"))return ["realityshow"];
  if(c.includes("keydstars")&&t.includes("behind the stars"))return ["e-sport","vlog"];
  if(c.includes("keydstars")&&/\b(teemo|league of legends|lol|wizer)\b/.test(t))return ["gameplay","league of legends"];
  if(c.includes("kamikat"))return ["gameplay","league of legends"];
  if(/\b(vlog|brasil game show|bgs)\b/.test(t)&&c.includes("limamosca"))return ["vlog"];
  if(/\b(wobbly life|wobblylife)\b/.test(t))return ["gameplay","wobblylife"];
  if(/\bminecraft\b/.test(t))return ["gameplay","minecraft"];
  if(/\bfortnite\b/.test(t))return ["gameplay","fortnite"];
  if(/\b(roblox|brookhaven|99 noites na floresta|dandy's world|flee the facility)\b/.test(t)||c==="ibella"||c==="soyibella"||c==="spinnyblox")return ["roblox","gameplay"];
  if(/\bvr\b/.test(t)&&c.includes("lanzinho"))return ["vr","gameplay"];
  if(/\bleague of legends\b/.test(t))return ["gameplay","league of legends"];
  if(/\bclash royale\b/.test(t))return ["gameplay","clash royale"];
  return [];
}
export default async function handler(req,res){
  if(req.method!=="GET")return res.status(405).end();
  const key=process.env.YOUTUBE_API_KEY;
  if(!key||!pending.length)return res.status(200).json({videos:{}});
  try{
    const videos={};
    for(let i=0;i<pending.length;i+=50){
      const q=new URLSearchParams({part:"snippet",id:pending.slice(i,i+50).join(","),fields:"items(id,snippet(title,channelTitle))"});
      const response=await fetch("https://www.googleapis.com/youtube/v3/videos?"+q,{headers:{"X-Goog-Api-Key":key},signal:AbortSignal.timeout(6000)});
      if(!response.ok)throw Error("YouTube unavailable");
      for(const item of (await response.json()).items||[]){
        const title=item.snippet?.title,channel=item.snippet?.channelTitle;
        if(pending.includes(item.id)&&typeof title==="string"&&typeof channel==="string")videos[item.id]={title,channel:normalize(channel).replace(/[^a-z0-9]/g,"").includes("saninplay")?"SanInPlay / IGN Brasil":channel,tags:tagsFor(title,channel)};
      }
    }
    res.setHeader("Cache-Control","public, max-age=60, s-maxage=3600, stale-while-revalidate=600");
    return res.status(200).json({videos});
  }catch{return res.status(503).json({videos:{}})}
}
