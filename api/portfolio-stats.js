import { readFileSync } from "node:fs";
const catalog = JSON.parse(readFileSync(new URL("../src/data/catalogo.json", import.meta.url),"utf8"));
const ids = [...new Set([...catalog.videos,...catalog.shorts].filter(v=>!v.hidden || v.includeInStats === true).map(v=>v.id))];
function catalogVersion(values){
  let hash=2166136261;
  for(const char of values.join("|")){hash^=char.charCodeAt(0);hash=Math.imul(hash,16777619)}
  return (hash>>>0).toString(16);
}
const version=catalogVersion(ids);
export default async function handler(req,res){
  if(req.method!=="GET")return res.status(405).end();
  // The versioned URL changes whenever a video enters or leaves the stats catalog.
  // Long edge caching avoids repeat YouTube API calls for an unchanged catalog.
  res.setHeader("Cache-Control","public, max-age=0, s-maxage=31536000, immutable");
  // Configure YOUTUBE_API_KEY in Vercel server-side environment; redeploy after changes.
  const key=process.env.YOUTUBE_API_KEY;
  if(!key){res.setHeader("Cache-Control","no-store");return res.status(200).json({configured:false,version})}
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
    if(!counts){res.setHeader("Cache-Control","public, max-age=0, s-maxage=300");return res.status(200).json({available:false,version})}
    return res.status(200).json({views,likes:reactions?likes:null,partial:counts!==ids.length||reactions!==ids.length,version});
  }catch{return res.status(503).json({available:false})}
}
