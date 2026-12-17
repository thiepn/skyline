// Stable IDs match the Phase 06 atlas slots; 8 is untextured, 255 is legacy inference.
export const MATERIALS07=Object.freeze([
 ['limestone',2.8],['stucco',3],['terracotta',2.1],['paving',3.5],['painted-timber',1.45],['glass',3],['foliage',1.5],['iron',3],['untextured',null]
].map(([name,scale],id)=>Object.freeze({id,name,scale,atlasSlot:id<8?id:null})));
export const LEGACY07=255;
