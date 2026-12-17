import * as THREE from 'three';
import type { SceneRenderer, SceneSnapshot, RenderFrame } from '../engine/contract.ts';
import { splitMesh } from '../engine/mesh.ts';

/** Opt-in visual bridge, not yet a qualified replacement for the Classic renderer. */
export class ThreeRenderer implements SceneRenderer {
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
  dispose(){if(this.disposed)return;this.disposed=true;for(const g of this.geometries)g.dispose();this.geometries=[];this.material.dispose();this.sun.shadow.dispose();this.renderer?.dispose();this.renderer=undefined;this.overlay?.remove();if(this.source)this.source.style.opacity=this.sourceOpacity;this.moving.clear();this.scene.clear();}
}
