/** The fonts of the interface: WOFF2 in base64 inside JSON, as every binary asset here. */
interface FontsFile {
  license: string;
  source: string;
  fonts: { family: string; weight: string; unicodeRange: string; woff2: string }[];
}

let loading: Promise<void> | undefined;

/** Downloads the fonts once and gives them to the page. */
export function loadFonts(url: string) {
  return (loading ??= load(url));
}

async function load(url: string) {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`${url}: HTTP ${response.status}`);
  const { fonts } = (await response.json()) as FontsFile;
  for (const { family, weight, unicodeRange, woff2 } of fonts) {
    const bytes = Uint8Array.from(atob(woff2), (c) => c.charCodeAt(0));
    document.fonts.add(new FontFace(family, bytes, { weight, unicodeRange }));
  }
}
