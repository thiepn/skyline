# Asset pipeline

Classic's generated art and original material maps remain in the immutable HTML. New production art belongs in `models/` (GLB, metres, Y-up), `materials/` (albedo sRGB, normal and roughness linear), and `lighting/` (HDRI/lightmaps). Every asset requires a manifest entry with author, license, source URL or original-authorship note, SHA-256, attribution and modifications. Visual assets may not silently change collision geometry. The experimental Three bridge currently uses the Classic vertex mesh; it is not the final art pipeline.
