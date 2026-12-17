import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import type { SceneRenderer, SceneSnapshot, RenderFrame } from '../engine/contract.ts';
import { splitMesh } from '../engine/mesh.ts';

/** Opt-in visual bridge, not yet a qualified replacement for the Classic renderer. */
export class ThreeRenderer implements SceneRenderer {
  readonly replacementVertexCount?: number;
  private landmark?: THREE.Group;
  static async withMarinaAsset(root: URL) {
    const [metaResponse, modelResponse] = await Promise.all([fetch(new URL('models/marina-lighthouse-indexed.json',root)),fetch(new URL('models/marina-lighthouse-indexed.glb',root))]);
    if (!metaResponse.ok || !modelResponse.ok) throw Error('Marina asset unavailable');
    const meta = await metaResponse.json(); const bytes = await modelResponse.arrayBuffer();
    const digest = Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),b=>b.toString(16).padStart(2,'0')).join('');
    if (digest !== meta.sha256 || !Number.isSafeInteger(meta.vertexCount) || meta.vertexCount <= 0) throw Error('Marina asset integrity failure');
    const gltf = await new GLTFLoader().parseAsync(bytes,root.href);
    let vertices=0; gltf.scene.traverse(o=>{if(o instanceof THREE.Mesh){vertices+=o.geometry.index?.count ?? o.geometry.getAttribute('position').count;o.castShadow=true;o.receiveShadow=true;}});
    if(vertices!==meta.vertexCount){disposeLandmark(gltf.scene);throw Error('Marina GLB vertex count mismatch');}
    return new ThreeRenderer(gltf.scene,vertices);
  }
  constructor(landmark?: THREE.Group, vertices?: number) {this.landmark=landmark;this.replacementVertexCount=vertices;}
  private renderer?: THREE.WebGLRenderer;
  private scene = new THREE.Scene();
  private camera = new THREE.PerspectiveCamera();
  private moving = new Map<string, THREE.Mesh>();
  private geometries: THREE.BufferGeometry[] = [];
  private material = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .8, metalness: 0, side: THREE.DoubleSide });
  private source?: HTMLCanvasElement;
  private overlay?: HTMLCanvasElement;
  private sourceOpacity = '';
  private width = 0; private height = 0;
  private lost = false; private disposed = false;
  private sun = new THREE.DirectionalLight(0xffdfb1, 2.3);
  private mesh(data: Float32Array, start = 0, count = data.length / 6 - start) {
    const { positions, colors } = splitMesh(data, start, count);
    // Classic RGB is display-authored; convert to linear for the PBR material.
    for (let i = 0; i < colors.length; i++) { const c = Math.max(0, Math.min(1, colors[i])); colors[i] = c <= .04045 ? c / 12.92 : ((c + .055) / 1.055) ** 2.4; }
    const g = new THREE.BufferGeometry(); this.geometries.push(g);
    g.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    g.setAttribute('color', new THREE.BufferAttribute(colors, 3)); g.computeVertexNormals(); g.computeBoundingSphere();
    const m = new THREE.Mesh(g, this.material); m.castShadow = true; m.receiveShadow = true; this.scene.add(m); return m;
  }
  init(s: SceneSnapshot) {
    this.source = s.sourceCanvas; this.sourceOpacity = s.sourceCanvas.style.opacity;
    const overlay = s.document.createElement('canvas'); this.overlay = overlay;
    Object.assign(overlay.style, { position:'absolute', inset:'0', width:'100%', height:'100%', pointerEvents:'none' });
    overlay.setAttribute('aria-hidden', 'true'); overlay.addEventListener('webglcontextlost', () => { this.lost = true; }); s.sourceCanvas.after(overlay);
    this.renderer = new THREE.WebGLRenderer({ canvas:overlay, antialias:true, alpha:false });
    this.renderer.setPixelRatio(1); this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping; this.renderer.toneMappingExposure = 1.05;
    this.renderer.shadowMap.enabled = true; this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.scene.background = new THREE.Color(0xa6c8dd); this.scene.fog = new THREE.FogExp2(0xa6c8dd, .007);
    this.scene.add(new THREE.HemisphereLight(0xc8e1ff, 0xb9a07b, 2));
    this.sun.position.set(-45, 80, -12); this.sun.target.position.set(0, 0, -60);
    Object.assign(this.sun.shadow.camera,{left:-85,right:85,top:85,bottom:-85,near:1,far:240});
    this.sun.shadow.mapSize.set(2048,2048); this.sun.shadow.bias=-.0002; this.sun.shadow.normalBias=.035; this.sun.castShadow=true;
    this.scene.add(this.sun,this.sun.target); this.camera.matrixAutoUpdate=false; this.camera.matrixWorldAutoUpdate=false;
    if(this.landmark)this.scene.add(this.landmark);
    for(const c of s.chunks) this.mesh(s.staticMesh,c.start,c.count);
    for(const m of s.moving) this.moving.set(m.id,this.mesh(m.data));
    // The original canvas remains the pointer-lock target; overlay never receives input.
    s.sourceCanvas.style.opacity='0';
  }
  frame(f: RenderFrame) {
    const r=this.renderer; if(!r||this.lost) throw Error('Three renderer is not initialized');
    if(this.width!==f.width||this.height!==f.height){this.width=f.width;this.height=f.height;r.setSize(f.width,f.height,false);}
    this.camera.matrixWorldInverse.fromArray(f.view); this.camera.matrixWorld.copy(this.camera.matrixWorldInverse).invert();
    this.camera.matrix.copy(this.camera.matrixWorld); this.camera.matrixWorldNeedsUpdate=false;
    this.camera.projectionMatrix.fromArray(f.projection); this.camera.projectionMatrixInverse.copy(this.camera.projectionMatrix).invert();
    for(const p of f.moving){const m=this.moving.get(p.id);if(m){m.visible=p.visible;m.position.set(p.x,p.y,p.z);}}
    r.shadowMap.enabled=f.shadows; r.render(this.scene,this.camera);
  }
  dispose(){if(this.disposed)return;this.disposed=true;for(const g of this.geometries)g.dispose();this.geometries=[];this.material.dispose();if(this.landmark){disposeLandmark(this.landmark);this.landmark=undefined;}this.sun.shadow.dispose();this.renderer?.dispose();this.renderer=undefined;this.overlay?.remove();if(this.source)this.source.style.opacity=this.sourceOpacity;this.moving.clear();this.scene.clear();}
}

function disposeLandmark(root: THREE.Group) {
 const geometries=new Set<THREE.BufferGeometry>(),materials=new Set<THREE.Material>(),textures=new Set<THREE.Texture>();
 root.traverse(o=>{if(o instanceof THREE.Mesh){geometries.add(o.geometry);for(const m of Array.isArray(o.material)?o.material:[o.material])materials.add(m);}});
 for(const m of materials){for(const value of Object.values(m))if(value instanceof THREE.Texture)textures.add(value);m.dispose();}
 for(const t of textures)t.dispose();for(const g of geometries)g.dispose();root.clear();
}
