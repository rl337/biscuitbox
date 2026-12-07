"""Vendored Unchartable SVG Skin Pack v1 assets for BiscuitBox desktop chrome."""

from __future__ import annotations

import json
import sys
from pathlib import Path

import pytest

from biscuitbox.skins import UNCHARTABLE_PIN, loader_root, skins_root

STATIC = Path(__file__).resolve().parents[1] / "static"
FIXTURE = STATIC / "chrome-fixture"


def test_vendored_biscuitbox_desktop_is_svg_skin_pack_v1() -> None:
    root = skins_root() / "biscuitbox-desktop"
    manifest = json.loads((root / "manifest.json").read_text(encoding="utf-8"))
    assert manifest["schema"] == "svg-skin-pack/v1"
    assert manifest["id"] == "biscuitbox-desktop"
    assert manifest["baker"] == "unchartable"
    assert manifest["profile"] == "biscuitbox-desktop-v1"
    assert set(manifest["tokens"]) >= {
        "surface",
        "ink",
        "accent",
        "selected",
        "edge_idle",
        "edge_live",
    }
    assert set(manifest["families"]["chrome"]) >= {"window", "button", "launcher"}
    assert (root / "skin-defs.svg").is_file()
    defs = (root / "skin-defs.svg").read_text(encoding="utf-8")
    assert 'id="chrome-window' in defs or 'id="chrome-launcher"' in defs
    assert "<script" not in defs.lower()


@pytest.mark.parametrize("pack_id", ["aqua", "neutral"])
def test_vendored_chrome_basic_packs(pack_id: str) -> None:
    root = skins_root() / pack_id
    manifest = json.loads((root / "manifest.json").read_text(encoding="utf-8"))
    assert manifest["schema"] == "svg-skin-pack/v1"
    assert manifest["id"] == pack_id
    assert manifest["profile"] == "chrome-basic"
    assert set(manifest["families"]["chrome"]) >= {"window", "button"}
    assert (root / "skin-defs.svg").is_file()


def test_vendored_js_loader_present() -> None:
    loader = loader_root() / "loader.js"
    assert loader.is_file()
    text = loader.read_text(encoding="utf-8")
    assert "svg-skin-pack/v1" in text
    assert "export async function loadPack" in text
    assert "biscuitbox-desktop-v1" in text
    assert UNCHARTABLE_PIN


def test_chrome_fixture_uses_loader_only() -> None:
    desktop = (FIXTURE / "desktop.js").read_text(encoding="utf-8")
    assert 'from "../svg-skin-pack/loader.js"' in desktop
    assert "SkinRegistry" in desktop
    assert "createInstance" in desktop
    assert "data-skin-contract" not in desktop or "svg-skin-pack/v1" in (
        FIXTURE / "index.html"
    ).read_text(encoding="utf-8")
    html = (FIXTURE / "index.html").read_text(encoding="utf-8")
    assert 'data-skin-contract="svg-skin-pack/v1"' in html


def test_no_private_biscuitbox_skin_schema() -> None:
    """Hard break: every vendored manifest is Unchartable svg-skin-pack/v1."""
    for path in skins_root().rglob("manifest.json"):
        data = json.loads(path.read_text(encoding="utf-8"))
        assert data.get("schema") == "svg-skin-pack/v1", path
        assert data.get("baker") == "unchartable", path
        assert "renderer" not in data
        assert "replaceable_by" not in data


@pytest.mark.skipif(sys.version_info < (3, 11), reason="unchartable requires Python >= 3.11")
def test_validate_vendored_packs_with_unchartable() -> None:
    pytest.importorskip("unchartable")
    from unchartable.skin_pack import validate_skin_pack

    catalogue = json.loads((skins_root() / 'skins.json').read_text())
    for pack_id in (entry['id'] for entry in catalogue['skins']):
        validate_skin_pack(skins_root() / pack_id)


@pytest.mark.skipif(sys.version_info < (3, 11), reason="unchartable requires Python >= 3.11")
def test_sync_skin_packs_round_trip(tmp_path: Path, monkeypatch: pytest.MonkeyPatch) -> None:
    pytest.importorskip("unchartable")
    from biscuitbox.skins import sync as sync_mod

    fake_static = tmp_path / "static"
    monkeypatch.setattr(sync_mod, "static_root", lambda: fake_static)
    written = sync_mod.sync_skin_packs(validate=True)
    assert (fake_static / "skins" / "biscuitbox-desktop" / "manifest.json").is_file()
    assert (fake_static / "skins" / "aqua" / "manifest.json").is_file()
    assert (fake_static / "svg-skin-pack" / "loader.js").is_file()
    assert "biscuitbox-desktop" in written


@pytest.mark.skipif(sys.version_info < (3, 11), reason="unchartable requires Python >= 3.11")
def test_python_loader_refuses_nonconformant_pack(tmp_path: Path) -> None:
    pytest.importorskip("unchartable")
    from unchartable.skin_pack import SkinPackError, load_skin_pack

    bad = tmp_path / "bad"
    bad.mkdir()
    (bad / "manifest.json").write_text(
        json.dumps({"schema": "not-a-pack", "id": "x"}),
        encoding="utf-8",
    )
    (bad / "skin-defs.svg").write_text(
        '<svg xmlns="http://www.w3.org/2000/svg"><defs/></svg>',
        encoding="utf-8",
    )
    with pytest.raises(SkinPackError):
        load_skin_pack(bad)

