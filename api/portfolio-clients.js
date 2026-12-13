const ids = ["UCWwE79E_-in6WnX9qm2oFcw","UCTvoH4HIsLhXolB32NYYJ0A","UCysh67hjMlQoXhX_qikNSXg","UC1n_yB_W-FZCbwajZPcs8Jw","UCJjBYhYo-UCzSztbp1WrqZw","UCngFcTjxySMBiPeD_VF5tAw","UCkidMPtKm8zHzqGPv8ttAOg","UCKfFviyQkZMTOIJpxfbESUg","UCUi7szTaDKgTkPlBgUZJlhw","UCfg4PAgKIurlvYJRhhukv_g"];
export default async function handler(req,res){
  if(req.method!=="GET")return res.status(405).end();
  const key=process.env.YOUTUBE_API_KEY;
  if(!key)return res.status(200).json({avatars:{},configured:false});
  try{
    const q=new URLSearchParams({part:"snippet",id:ids.join(","),fields:"items(id,snippet(thumbnails))"});
    const response=await fetch("https://www.googleapis.com/youtube/v3/channels?"+q,{headers:{"X-Goog-Api-Key":key},signal:AbortSignal.timeout(6000)});
    if(!response.ok)throw Error("YouTube API unavailable");
    const avatars={};
    for(const item of (await response.json()).items||[]){
      const t=item.snippet?.thumbnails;
      const url=t?.medium?.url||t?.default?.url||t?.high?.url;
      if(url&&ids.includes(item.id))avatars[item.id]=url;
    }
    res.setHeader("Cache-Control","public, max-age=300, s-maxage=86400, stale-while-revalidate=3600");
    return res.status(200).json({avatars});
  }catch{return res.status(503).json({avatars:{}})}
}
