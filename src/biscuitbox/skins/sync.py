"""Sync Unchartable SVG Skin Pack v1 artifacts into BiscuitBox ``static/``.

Normative pack+loader SoT lives in Unchartable (SKIN-01). BiscuitBox vendors
validated packs and the JS loader for static hosting; this module refreshes
those copies from an installed Unchartable pin and re-validates.
"""

from __future__ import annotations

import argparse
import shutil
from pathlib import Path

UNCHARTABLE_PIN = "a5075cf3bdbfb964f7e375be703bdd21d5d2b613"

# biscuitbox-desktop-v1 profile + chrome-basic packs for skin swap fixtures.
# The installed catalogue owns the pack list; no private duplicate registry.
LOADER_FILES = ("loader.js", "widgets.js", "registry.js")


def repo_root() -> Path:
    """Return the repository root (parent of ``src/``)."""
    return Path(__file__).resolve().parents[3]


def static_root() -> Path:
    return repo_root() / "static"


def skins_root() -> Path:
    return static_root() / "skins"


def loader_root() -> Path:
    return static_root() / "svg-skin-pack"


def sync_skin_packs(*, validate: bool = True) -> dict[str, Path]:
    """Copy packaged Unchartable packs + JS loader into ``static/``.

    Requires ``unchartable`` installed at a revision that includes SVG Skin
    Pack v1 (BiscuitBox pins ``UNCHARTABLE_PIN`` / PR #13). Packs come from the
    installed package, including the matching packaged JS runtime. No network
    request or independently pinned raw loader is used.
    """
    try:
        from unchartable.skin_pack import validate_skin_pack
        from unchartable.skin_pack.builtin import packaged_skin_pack_root
    except ImportError as exc:  # pragma: no cover - env dependent
        raise RuntimeError(
            "unchartable is required to sync skin packs "
            "(pip install -e '.[skins]'; "
            f"pin {UNCHARTABLE_PIN})"
        ) from exc

    written: dict[str, Path] = {}
    out_skins = skins_root()
    out_skins.mkdir(parents=True, exist_ok=True)
    from unchartable import SkinRegistry

    registry = SkinRegistry()
    for entry in registry.discover():
        pack_id = entry.id
        src = packaged_skin_pack_root(pack_id)
        dest = out_skins / pack_id
        if dest.exists():
            shutil.rmtree(dest)
        shutil.copytree(src, dest)
        if validate:
            validate_skin_pack(dest)
        written[pack_id] = dest

    shutil.copyfile(registry.bundled_root() / "skins.json", out_skins / "skins.json")
    dest_loader = loader_root()
    dest_loader.mkdir(parents=True, exist_ok=True)
    from unchartable import browser_loader_root

    local_loader = browser_loader_root()
    for name in LOADER_FILES:
        dest_file = dest_loader / name
        shutil.copy2(local_loader / name, dest_file)
        written[f"loader:{name}"] = dest_file
    return written


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(
        description=("Sync Unchartable SVG Skin Pack v1 assets into BiscuitBox static/")
    )
    parser.add_argument(
        "--no-validate",
        action="store_true",
        help="Skip validate_skin_pack after copy (not recommended)",
    )
    args = parser.parse_args(argv)
    written = sync_skin_packs(validate=not args.no_validate)
    for key, path in written.items():
        print(f"synced {key} → {path}")
    print(f"unchartable pin expected: {UNCHARTABLE_PIN}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
