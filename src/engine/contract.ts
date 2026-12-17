/** Renderer boundary. Game state remains owned by the qualified Classic simulation. */
export interface MeshChunk { start: number; count: number; min: number[]; max: number[] }
export interface MovingMesh { id: string; data: Float32Array }
export interface SceneSnapshot { document: Document; sourceCanvas: HTMLCanvasElement; staticMesh: Float32Array; chunks: MeshChunk[]; moving: MovingMesh[] }
export interface MovingPose { id: string; x: number; y: number; z: number; visible: boolean }
export interface RenderFrame { view: number[]; projection: number[]; moving: MovingPose[]; width: number; height: number; shadows: boolean; elapsed: number }
export interface SceneRenderer { readonly replacementVertexCount?: number; init(scene: SceneSnapshot): void; frame(frame: RenderFrame): void; dispose(): void }
declare global { interface Window { __skylineRenderer?: SceneRenderer } }
