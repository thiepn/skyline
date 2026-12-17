import type { SceneRenderer } from './engine/contract.ts';
const status = document.querySelector<HTMLElement>('#status')!;
const params = new URLSearchParams(location.search);
let adapter: SceneRenderer | undefined;
const pbr = params.get('district') === 'marina-pbr';
const marina = pbr || params.get('district') === 'marina';
let source = pbr ? './marina-pbr.html' : marina ? './marina.html' : './classic.html';
if (params.get('renderer') === 'three') {
  try { const { ThreeRenderer } = await import('./rendering/three-renderer.ts'); adapter = pbr ? await ThreeRenderer.withMarinaAsset(new URL('./',document.baseURI)) : new ThreeRenderer(); window.__skylineRenderer = adapter; source = pbr ? './marina-pbr-three.html' : marina ? './marina-three.html' : './bridge.html'; }
  catch (error) { console.warn('Three preview unavailable; using the existing WebGL preview', error); }
}
const iframe = document.createElement('iframe'); iframe.title = 'SKYLINE first-person parkour'; iframe.src = source;
iframe.allow = 'fullscreen'; status.replaceWith(iframe);
window.addEventListener('pagehide', () => { if (!adapter) return; adapter.dispose(); delete window.__skylineRenderer; }, { once: true });
