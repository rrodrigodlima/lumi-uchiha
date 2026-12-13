import catalog from './catalogo.json';
export const VIDEO_DATA = catalog.videos.map(v => ({hidden:false, ...v}));
export const SHORTS_DATA = catalog.shorts.map(v => ({hidden:false, ...v}));
