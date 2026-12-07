# SVG Skin Pack v1 — browser loader (MVP)

Framework-independent ES module for June, BiscuitBox, and other hosts.

```js
import { loadPack, createInstance, SkinPackError } from './loader.js';

const pack = await loadPack('https://example.com/skins/neutral/');
const svg = document.querySelector('svg');
const windowChrome = createInstance(svg, pack, 'chrome', 'window', {
  width: 640,
  height: 480,
});
windowChrome.resize(800, 600);
```

- Directory URLs work in this MVP.
- ZIP/File requires `loadPack(file, { unzip })` with a host-supplied unzip that
  returns a `{ relativePath: text }` map (keeps dependencies out of the core).
- Non-conformant packs throw `SkinPackError` and must not be used.

Normative requirements: `docs/requirements/svg-skin-pack.md`.


The installed wheel now supplies loader.js, widgets.js and registry.js together.
SkinRegistry discovers ../skins/skins.json automatically. Extra searchUrls
register independently hosted skin catalogues; local files require explicit
user-selected File/Directory handles. Python sync copies every entry in the
installed catalogue, including the recreated OS and Socials appearance packs.
