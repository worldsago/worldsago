import { GLTFLoader, type GLTF } from 'three/addons/loaders/GLTFLoader.js';

/** How a model is kept: a GLB in base64 inside JSON, as some hosting serves no .glb files. */
interface ModelFile {
  format: 'glb-base64';
  license: string;
  glb: string;
}

/** Downloads a model, telling how far it is. `total` is 0 where the server does not say. */
export async function loadModel(
  url: string,
  onProgress: (loaded: number, total: number) => void,
  signal: AbortSignal,
): Promise<GLTF> {
  const response = await fetch(url, { signal });
  if (!response.ok || !response.body) throw new Error(`${url}: HTTP ${response.status}`);

  // Packed on the way, it is longer here than the server says.
  const packed = response.headers.get('content-encoding');
  const total = packed ? 0 : Number(response.headers.get('content-length')) || 0;
  const reader = response.body.getReader();
  const parts: BlobPart[] = [];
  let loaded = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    parts.push(value);
    loaded += value.length;
    onProgress(loaded, total);
  }

  const file = JSON.parse(await new Blob(parts).text()) as ModelFile;
  const bytes = Uint8Array.from(atob(file.glb), (c) => c.charCodeAt(0));
  return new GLTFLoader().parseAsync(bytes.buffer, '');
}
