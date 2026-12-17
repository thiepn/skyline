/** Production asset metadata. Asset transforms and collision geometry are independently owned. */
export interface AssetEntry {
  id: string;
  path: string;
  kind: 'model' | 'albedo' | 'normal-roughness' | 'environment' | 'lightmap' | 'mesh-source';
  author: string;
  license: string;
  source: string;
  sha256: string;
  attribution: string;
  modifications: string;
}
export function assetURL(entry: AssetEntry, root: URL): URL {
  if (!/^[\w.-]+(?:\/[\w.-]+)*$/.test(entry.path) || entry.path.split('/').some(s=>s==='.'||s==='..')) throw Error('Invalid asset path');
  return new URL(entry.path, root);
}
