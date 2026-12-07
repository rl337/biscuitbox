# SVG Skin Pack (BiscuitBox consumer note)

**Normative SoT is Unchartable**, not this document.

- Spec: [Unchartable `docs/requirements/svg-skin-pack.md`](https://github.com/rl337/unchartable/blob/a5075cf3bdbfb964f7e375be703bdd21d5d2b613/docs/requirements/svg-skin-pack.md)
  (SKIN-01…SKIN-11)
- Issue / delivery: [unchartable#12](https://github.com/rl337/unchartable/issues/12),
  [PR #13](https://github.com/rl337/unchartable/pull/13) (merged)
- BiscuitBox pin: Unchartable `a5075cf3bdbfb964f7e375be703bdd21d5d2b613` via
  `biscuitbox[skins]` (`UNCHARTABLE_PIN`)

## BiscuitBox role

| Concern | Owner |
|---------|--------|
| Pack schema, validate, bake helpers, Loader Python / Loader JS | **Unchartable** |
| Host layout, interaction, a11y, command buses | **BiscuitBox** |
| Vendored pack copies under `static/skins/` + loader under `static/svg-skin-pack/` | BiscuitBox (synced from pin) |

BiscuitBox MUST NOT publish a conflicting pack schema or private skin format.
Refresh vendored assets with:

```bash
pip install -e '.[skins]'   # Python >= 3.11
python -m biscuitbox.skins
```

Browser hosts load packs only through Unchartable Loader JS
(`static/svg-skin-pack/loader.js`). Non-conformant packs are refused
(fail-fast; SKIN-06/07).

## Packs used by the chrome fixture

| Pack id | Profile | Path |
|---------|---------|------|
| `biscuitbox-desktop` | `biscuitbox-desktop-v1` | `/static/skins/biscuitbox-desktop/` |
| `aqua` | `chrome-basic` | `/static/skins/aqua/` |
| `neutral` | `chrome-basic` | `/static/skins/neutral/` |

Desktop chrome fixture: `static/chrome-fixture/` (Loader JS mount + pack swap).

Remaining `biscuitbox-desktop-v1` chrome symbols beyond window/button/launcher
are documented upstream and not required yet.
