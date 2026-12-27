// Resolve the official channel profile images, not video thumbnails.
const clients = {
  paulo:"PauloVitaShow", ibella:"ibella", soybella:"soyibella", keyd:"keydesports",
  webedia:"Webedia_Brasil", unspeakable:"UnspeakablePlays", lima:"LimaMosca",
  cadres:"cadresblox77", cadresMinecraft:"CadresPlayer", inco:"inco2537", chica:"chicalive",
  moveon:"moveonmarcas", ign:"ignbrasil"
};
function safeAvatar(value) {
  try {
    const url = new URL(value.replace(/&amp;/g,"&").replace(/\\u0026/g,"&"));
    return url.protocol === "https:" && /^(yt3\.ggpht\.com|yt3\.googleusercontent\.com)$/.test(url.hostname) ? url.href : null;
  } catch { return null; }
}
async function avatar(handle, key) {
  if (key) {
    try {
      const query = new URLSearchParams({part:"snippet",forHandle:handle,fields:"items(snippet(thumbnails))"});
      const response = await fetch("https://www.googleapis.com/youtube/v3/channels?"+query,{
        headers:{"X-Goog-Api-Key":key},signal:AbortSignal.timeout(3500)
      });
      if(response.ok){
        const item=(await response.json()).items?.[0]?.snippet?.thumbnails;
        const url=safeAvatar(item?.medium?.url||item?.high?.url||item?.default?.url||"");
        if(url)return url;
      }
    } catch {}
  }
  // Public channel metadata is a best-effort fallback if the API is not configured.
  try {
    const response=await fetch("https://www.youtube.com/@"+handle,{
      headers:{"User-Agent":"Mozilla/5.0","Accept-Language":"en-US,en;q=0.9"},
      signal:AbortSignal.timeout(4500)
    });
    if(!response.ok)return null;
    const html=await response.text();
    const metadata=html.match(/<meta\b[^>]*(?:property|name)=["']og:image["'][^>]*>/i)?.[0];
    const image=metadata?.match(/content=["']([^"']+)["']/i)?.[1];
    return image?safeAvatar(image):null;
  }catch{return null;}
}
export default async function handler(req,res){
  if(req.method!=="GET")return res.status(405).end();
  const entries=await Promise.all(Object.entries(clients).map(async ([id,handle])=>[id,await avatar(handle,process.env.YOUTUBE_API_KEY)]));
  const avatars=Object.fromEntries(entries.filter(([,url])=>url));
  const complete=Object.keys(avatars).length===Object.keys(clients).length;
  res.setHeader("Cache-Control",complete?"public, max-age=300, s-maxage=86400, stale-while-revalidate=3600":"public, max-age=60, s-maxage=300");
  return res.status(200).json({avatars});
}
