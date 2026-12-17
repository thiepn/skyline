import type { SceneRenderer } from './engine/contract.ts';
const status = document.querySelector<HTMLElement>('#status')!;
const params = new URLSearchParams(location.search);
let adapter: SceneRenderer | undefined;
const marina = params.get('district') === 'marina';
let source = marina ? './marina.html' : './classic.html';
if (params.get('renderer') === 'three') {
  try { const { ThreeRenderer } = await import('./rendering/three-renderer.ts'); adapter = new ThreeRenderer(); window.__skylineRenderer = adapter; source = marina ? './marina-three.html' : './bridge.html'; }
  catch (error) { console.warn('Three preview unavailable; using Classic', error); }
}
const iframe = document.createElement('iframe'); iframe.title = 'SKYLINE first-person parkour'; iframe.src = source;
iframe.allow = 'fullscreen'; status.replaceWith(iframe);
window.addEventListener('pagehide', () => { if (!adapter) return; adapter.dispose(); delete window.__skylineRenderer; }, { once: true });
