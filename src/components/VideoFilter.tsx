import { useState } from "react";
import * as Popover from "@radix-ui/react-popover";
import { Check, X, Star } from "lucide-react";
import "./video-filter.css";

type Video = { tags: string[]; popular: boolean; hidden?: boolean };

export function selectVideos<T extends Video>(videos: T[], category: string) {
  const visible = videos.filter(v => !v.hidden);
  if (category === "populares") return visible.filter(v => v.popular).slice(0, 12);
  return category === "todos" ? visible : visible.filter(v => v.tags.includes(category));
}

export function VideoFilter({ videos, value, change }: {
  videos: Video[]; value: string; change: (tag: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const tags = [...new Set(selectVideos(videos, "todos").flatMap(v => v.tags))].sort();
  return <Popover.Root open={open} onOpenChange={setOpen}>
    <Popover.Trigger className="lumi-filter" aria-label={"Filtro de vídeos, categoria " + value}>
      <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M2 4a1 1 0 0 1 1-1h18a1 1 0 0 1 .76 1.65L14 13.7v5.1a1 1 0 0 1-.55.9l-2 1A1 1 0 0 1 10 20v-6.3L2.24 4.65A1 1 0 0 1 2 4Z"/></svg><span>Filtro</span>
    </Popover.Trigger>
    <Popover.Portal>
      <Popover.Content align="end" sideOffset={9} collisionPadding={12} className="lumi-menu" aria-label="Categorias de vídeo">
        <div className="lumi-title">✦ // FILTRAR VÍDEOS <Popover.Close aria-label="Fechar"><X size={16}/></Popover.Close></div>
        {["populares","todos",...tags].map(tag =>
          <button type="button" key={tag} aria-pressed={value === tag}
            onClick={() => { change(tag); setOpen(false); }}>
            {tag === "populares" ? <Star size={14}/> : <span>#</span>}
            <strong>{tag}</strong>
            {value === tag && <Check size={15}/>}
            <small>{selectVideos(videos,tag).length}</small>
          </button>)}
      </Popover.Content>
    </Popover.Portal>
  </Popover.Root>;
}
