import type { SceneRenderer } from './engine/contract.ts';
const status = document.querySelector<HTMLElement>('#status')!;
const params = new URLSearchParams(location.search);
let adapter: SceneRenderer | undefined;
const release = params.get('district') === 'release';
const premium = release || params.get('district') === 'marina-premium';
const runtime = params.get('district') === 'marina-runtime';
const assets = premium || runtime || params.get('district') === 'marina-assets';
const surfaces = assets || params.get('district') === 'marina-surfaces';
const harbor = surfaces || params.get('district') === 'marina-harbor';
const environment = harbor || params.get('district') === 'marina-environment';
const pbr = params.get('district') === 'marina-pbr';
const marina = pbr || params.get('district') === 'marina';
let source = release ? './marina-release.html' : premium ? './marina-premium.html' : runtime ? './marina-runtime-served.html' : assets ? './marina-assets.html' : surfaces ? './marina-surfaces.html' : harbor ? './marina-harbor.html' : environment ? './marina-environment.html' : pbr ? './marina-pbr.html' : marina ? './marina.html' : './classic.html';
if (environment && params.get('renderer') === 'three') console.warn('Environment preview currently requires native WebGL; Three art parity is not qualified');
if (!environment && params.get('renderer') === 'three') {
  try { const { ThreeRenderer } = await import('./rendering/three-renderer.ts'); adapter = pbr ? await ThreeRenderer.withMarinaAsset(new URL('./',document.baseURI)) : new ThreeRenderer(); window.__skylineRenderer = adapter; source = pbr ? './marina-pbr-three.html' : marina ? './marina-three.html' : './bridge.html'; }
  catch (error) { console.warn('Three preview unavailable; using the existing WebGL preview', error); }
}
if (runtime) {
  try { const { loadRuntimeBundle08 } = await import('./runtime/asset-loader.mjs'); Object.assign(window,{__skylineRuntime08:await loadRuntimeBundle08(new URL('./',document.baseURI))}); }
  catch (error) { console.warn('Runtime asset download unavailable; using local geometry and textures',error); }
}
const iframe = document.createElement('iframe'); iframe.title = 'SKYLINE first-person parkour'; iframe.src = source;
if (runtime) iframe.addEventListener('load',()=>Reflect.deleteProperty(window,'__skylineRuntime08'),{once:true});
iframe.allow = 'fullscreen'; status.replaceWith(iframe);
window.addEventListener('pagehide', () => { if (!adapter) return; adapter.dispose(); delete window.__skylineRenderer; }, { once: true });
