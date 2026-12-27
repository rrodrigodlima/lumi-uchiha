import { readFileSync } from "node:fs";
const catalog = JSON.parse(readFileSync(new URL("../src/data/catalogo.json", import.meta.url),"utf8"));
const ids = [...new Set([...catalog.videos,...catalog.shorts].filter(v=>!v.hidden || v.includeInStats === true).map(v=>v.id))];
export default async function handler(req,res){
  if(req.method!=="GET")return res.status(405).end();
  res.setHeader("Cache-Control","public, max-age=60, s-maxage=300, stale-while-revalidate=300");
  // Configure YOUTUBE_API_KEY in Vercel server-side environment; redeploy after changes.
  const key=process.env.YOUTUBE_API_KEY;
  if(!key)return res.status(200).json({configured:false});
  let views=0, likes=0, counts=0, reactions=0;
  try {
    for(let i=0;i<ids.length;i+=50){
      const q=new URLSearchParams({part:"statistics",id:ids.slice(i,i+50).join(","),fields:"items(statistics(viewCount,likeCount))"});
      const response=await fetch("https://www.googleapis.com/youtube/v3/videos?"+q,{headers:{"X-Goog-Api-Key":key},signal:AbortSignal.timeout(8000)});
      if(!response.ok)throw Error("YouTube API request failed");
      const payload=await response.json();
      for(const {statistics:s} of (payload.items||[])){
        if(s?.viewCount!=null){views+=Number(s.viewCount);counts++}
        if(s?.likeCount!=null){likes+=Number(s.likeCount);reactions++}
      }
    }
    if(!counts)return res.status(200).json({available:false,updatedAt:new Date().toISOString()});
    return res.status(200).json({views,likes:reactions?likes:null,partial:counts!==ids.length||reactions!==ids.length,updatedAt:new Date().toISOString()});
  }catch{return res.status(503).json({available:false})}
}
