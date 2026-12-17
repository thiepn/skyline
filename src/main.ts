import type { SceneRenderer } from './engine/contract.ts';
const status = document.querySelector<HTMLElement>('#status')!;
const params = new URLSearchParams(location.search);
let adapter: SceneRenderer | undefined;
const assets = params.get('district') === 'marina-assets';
const surfaces = assets || params.get('district') === 'marina-surfaces';
const harbor = surfaces || params.get('district') === 'marina-harbor';
const environment = harbor || params.get('district') === 'marina-environment';
const pbr = params.get('district') === 'marina-pbr';
const marina = pbr || params.get('district') === 'marina';
let source = assets ? './marina-assets.html' : surfaces ? './marina-surfaces.html' : harbor ? './marina-harbor.html' : environment ? './marina-environment.html' : pbr ? './marina-pbr.html' : marina ? './marina.html' : './classic.html';
if (environment && params.get('renderer') === 'three') console.warn('Environment preview currently requires native WebGL; Three art parity is not qualified');
if (!environment && params.get('renderer') === 'three') {
  try { const { ThreeRenderer } = await import('./rendering/three-renderer.ts'); adapter = pbr ? await ThreeRenderer.withMarinaAsset(new URL('./',document.baseURI)) : new ThreeRenderer(); window.__skylineRenderer = adapter; source = pbr ? './marina-pbr-three.html' : marina ? './marina-three.html' : './bridge.html'; }
  catch (error) { console.warn('Three preview unavailable; using the existing WebGL preview', error); }
}
const iframe = document.createElement('iframe'); iframe.title = 'SKYLINE first-person parkour'; iframe.src = source;
iframe.allow = 'fullscreen'; status.replaceWith(iframe);
window.addEventListener('pagehide', () => { if (!adapter) return; adapter.dispose(); delete window.__skylineRenderer; }, { once: true });
