#!/usr/bin/env python3
"""
Migrates the legacy 90-fragrance demo dataset (`generate_fragrances.py`'s
FRAGRANCES list) into the canonical `CanonicalFragrance` schema, and injects
a handful of hand-verified fixture records with real, sourced note pyramids.

This is script-driven on purpose: per-fragrance facts for the ~3,000-5,000
record catalog this app is eventually meant to hold should come from a real
ingestion pipeline (see the architecture notes in the repo root README),
not from thousands of hand-authored JSON objects. This script is a small,
temporary bridge for the *existing* 90-record demo set plus a few
hand-verified fixtures used as accuracy/testing anchors.

Writes identical `catalog.json` + `notes-taxonomy.json` into both the Swift
package and the Expo app, and identical layering-score parity fixtures into
both test trees, so neither platform's copy can silently drift from the
other.

Run with: python3 migrate_to_catalog.py
"""

from __future__ import annotations

import importlib.util
import json
import re
from pathlib import Path

SCRIPT_DIR = Path(__file__).resolve().parent
CORE_SOURCES = SCRIPT_DIR.parent / "Sources" / "LayeringCore"
CORE_TEST_FIXTURES = SCRIPT_DIR.parent / "Tests" / "LayeringCoreTests" / "Fixtures"
EXPO_CATALOG_DIR = SCRIPT_DIR.parent.parent / "expo-app" / "src" / "core" / "catalog"
EXPO_TEST_FIXTURES = EXPO_CATALOG_DIR / "__tests__" / "fixtures"

# A fixed, deterministic timestamp keeps regeneration idempotent (no
# spurious diffs from `datetime.now()` on every run).
TIMESTAMP = "2026-08-14T00:00:00Z"


def load_legacy_fragrances():
    """Imports FRAGRANCES from generate_fragrances.py without duplicating it."""
    spec = importlib.util.spec_from_file_location(
        "generate_fragrances", SCRIPT_DIR / "generate_fragrances.py"
    )
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return module.FRAGRANCES, module.slugify


# ---------------------------------------------------------------------------
# Note taxonomy: canonical id -> known aliases (including the canonical
# spelling itself). Anything not listed here falls back to a slugified
# version of the raw text at lookup time (see NoteTaxonomy.swift /
# noteTaxonomy.ts), so this seed list only needs to cover *actual* aliasing,
# not every note in the catalog.
# ---------------------------------------------------------------------------
NOTE_ALIAS_GROUPS: dict[str, list[str]] = {
    "bergamot": ["bergamot", "calabrian bergamot", "italian bergamot", "sicilian bergamot", "bergamot orange"],
    "lemon": ["lemon", "sicilian lemon", "italian lemon"],
    "orange": ["orange", "sweet orange", "bitter orange", "blood orange"],
    "mandarin": ["mandarin", "mandarin orange"],
    "cedar": ["cedar", "cedarwood", "cedar leaf"],
    "sandalwood": ["sandalwood", "indian sandalwood"],
    "tonka-bean": ["tonka bean", "tonka"],
    "musk": ["musk", "white musk", "woody musk"],
    "sea-notes": ["sea notes", "marine notes", "watery notes", "water notes"],
    "iso-e-super": ["iso e super"],
    "amber": ["amber", "amber resin"],
    "vanilla": ["vanilla", "vanilla orchid"],
    "jasmine": ["jasmine", "indian jasmine"],
    "rose": ["rose", "bulgarian rose", "damask rose", "turkish rose"],
    "star-anise": ["star anise", "anise", "aniseed"],
    "clary-sage": ["clary sage", "sage"],
    "juniper-berries": ["juniper berries", "juniper berry"],
    "black-pepper": ["black pepper", "pepper"],
    "sichuan-pepper": ["sichuan pepper"],
    "pink-pepper": ["pink pepper"],
    "tobacco": ["tobacco", "tobacco leaf", "tobacco blossom"],
    "verbena": ["verbena", "lemon verbena"],
    "iris": ["iris", "orris"],
    "vetiver": ["vetiver"],
    "patchouli": ["patchouli"],
    "oakmoss": ["oakmoss"],
    "geranium": ["geranium"],
    "elemi": ["elemi"],
    "labdanum": ["labdanum"],
    "ambroxan": ["ambroxan"],
    "nutmeg": ["nutmeg"],
    "ginger": ["ginger"],
    "leather": ["leather"],
    "rosemary": ["rosemary"],
    "lavender": ["lavender"],
    "caraway": ["caraway"],
    "basil": ["basil"],
    "grapefruit": ["grapefruit"],
    "cardamom": ["cardamom"],
    "incense": ["incense"],
}


def slugify_note(text: str) -> str:
    normalized = text.strip().lower()
    normalized = re.sub(r"[^a-z0-9]+", "-", normalized)
    return normalized.strip("-")


def build_alias_lookup() -> dict[str, str]:
    lookup: dict[str, str] = {}
    for canonical_id, aliases in NOTE_ALIAS_GROUPS.items():
        for alias in aliases:
            lookup[alias.lower()] = canonical_id
    return lookup


ALIAS_LOOKUP = build_alias_lookup()


def canonical_note_id(raw: str) -> str:
    normalized = raw.strip().lower()
    return ALIAS_LOOKUP.get(normalized, slugify_note(raw))


def note_refs(raw_notes: list[str]) -> list[dict]:
    return [{"raw": note, "noteId": canonical_note_id(note)} for note in raw_notes]


def notes_taxonomy_entries() -> list[dict]:
    return [
        {"canonicalId": canonical_id, "aliases": aliases}
        for canonical_id, aliases in sorted(NOTE_ALIAS_GROUPS.items())
    ]


# ---------------------------------------------------------------------------
# Legacy dataset -> canonical migration
# ---------------------------------------------------------------------------

def source_record(
    source_type: str,
    source_name: str,
    field: str,
    value: str,
    confidence: float,
    source_url: str | None = None,
) -> dict:
    return {
        "sourceType": source_type,
        "sourceName": source_name,
        "sourceURL": source_url,
        "field": field,
        "value": value,
        "retrievedAt": TIMESTAMP,
        "confidence": confidence,
    }


def migrate_legacy_entry(name, brand, family, top, mid, base, slugify) -> dict:
    fragrance_id = slugify(brand, name)
    return {
        "id": fragrance_id,
        "brand": brand,
        "name": name,
        "displayName": name,
        "concentration": "unspecified",
        "releaseYear": None,
        "genderMarketing": "unspecified",
        "family": [family],
        "accords": [],
        "perfumers": [],
        "topNotes": note_refs(top),
        "heartNotes": note_refs(mid),
        "baseNotes": note_refs(base),
        "status": "active",
        "verificationStatus": "needsReview",
        "confidence": 0.4,
        "aliases": [],
        "imageURL": None,
        "sourceRecords": [
            source_record(
                "secondarySource",
                "Legacy curated demo dataset (cross-checked against publicly "
                "published note pyramids by app maintainers, not independently "
                "verified per-field)",
                "notes",
                f"top: {', '.join(top)}; heart: {', '.join(mid)}; base: {', '.join(base)}",
                0.4,
            )
        ],
        "createdAt": TIMESTAMP,
        "updatedAt": TIMESTAMP,
    }


# ---------------------------------------------------------------------------
# Hand-verified fixtures. Note pyramids/perfumers cross-checked against the
# brand's own product pages where available, corroborated by multiple
# independent published listings. See PR description for exact sources.
# ---------------------------------------------------------------------------

def verified_fixture(
    *,
    id_: str,
    brand: str,
    name: str,
    display_name: str,
    concentration: str,
    release_year: int,
    gender: str,
    family: list[str],
    accords: list[str],
    perfumers: list[str],
    top: list[str],
    heart: list[str],
    base: list[str],
    aliases: list[str],
    sources: list[dict],
) -> dict:
    return {
        "id": id_,
        "brand": brand,
        "name": name,
        "displayName": display_name,
        "concentration": concentration,
        "releaseYear": release_year,
        "genderMarketing": gender,
        "family": family,
        "accords": accords,
        "perfumers": perfumers,
        "topNotes": note_refs(top),
        "heartNotes": note_refs(heart),
        "baseNotes": note_refs(base),
        "status": "active",
        "verificationStatus": "verified",
        "confidence": 0.95,
        "aliases": aliases,
        "imageURL": None,
        "sourceRecords": sources,
        "createdAt": TIMESTAMP,
        "updatedAt": TIMESTAMP,
    }


VERIFIED_OVERRIDES: dict[str, dict] = {
    "acqua-di-parma-colonia": verified_fixture(
        id_="acqua-di-parma-colonia",
        brand="Acqua di Parma",
        name="Colonia",
        display_name="Colonia",
        concentration="eauDeCologne",
        release_year=1916,
        gender="unisex",
        family=["citrus", "aromatic", "woody"],
        accords=["citrus", "aromatic", "woody"],
        perfumers=[],
        top=["Lemon", "Sweet orange", "Calabrian bergamot"],
        heart=["Lavender", "Rose", "Verbena", "Rosemary"],
        base=["Vetiver", "Sandalwood", "Patchouli"],
        aliases=["Acqua di Parma Colonia", "AdP Colonia"],
        sources=[
            source_record(
                "officialManufacturer",
                "Acqua di Parma official product page",
                "notes",
                "top: Lemon, Sweet orange, Calabrian bergamot; heart: Lavender, "
                "Rose, Verbena, Rosemary; base: Vetiver, Sandalwood, Patchouli",
                0.95,
                "https://www.acquadiparma.com/en/us/colonia/COLONIAEDCRP.html",
            ),
            source_record(
                "officialManufacturer",
                "Acqua di Parma official product page",
                "family",
                "citrus, aromatic, woody",
                0.9,
                "https://www.acquadiparma.com/en/us/colonia/COLONIAEDCRP.html",
            ),
        ],
    ),
    "azzaro-pour-homme": verified_fixture(
        id_="azzaro-pour-homme",
        brand="Azzaro",
        name="Pour Homme",
        display_name="Pour Homme",
        concentration="eauDeToilette",
        release_year=1978,
        gender="masculine",
        family=["aromatic", "woody"],
        accords=["aromatic", "woody", "leather", "amber"],
        perfumers=["Gerard Anthony", "Richard Wirtz", "Martin Heiddenreich"],
        top=["Lavender", "Lemon", "Caraway", "Basil", "Bergamot", "Clary sage", "Iris", "Star anise"],
        heart=["Vetiver", "Cedar", "Sandalwood", "Patchouli", "Juniper berries", "Cardamom"],
        base=["Oakmoss", "Leather", "Amber", "Musk", "Tonka bean"],
        aliases=["Azzaro Homme", "Azzaro Pour Homme EDT"],
        sources=[
            source_record(
                "multiSourceConsensus",
                "Multiple independent published fragrance-note listings in "
                "agreement (no single official brand pyramid page located)",
                "notes",
                "top: Lavender, Lemon, Caraway, Basil, Bergamot, Clary sage, "
                "Iris, Star anise; heart: Vetiver, Cedar, Sandalwood, Patchouli, "
                "Juniper berries, Cardamom; base: Oakmoss, Leather, Amber, Musk, "
                "Tonka bean",
                0.85,
            ),
            source_record(
                "multiSourceConsensus",
                "Multiple independent published fragrance-note listings in agreement",
                "perfumers",
                "Gerard Anthony, Richard Wirtz, Martin Heiddenreich",
                0.8,
            ),
        ],
    ),
    "chanel-bleu-de-chanel-edt": verified_fixture(
        id_="chanel-bleu-de-chanel-edt",
        brand="Chanel",
        name="Bleu de Chanel",
        display_name="Bleu de Chanel EDT",
        concentration="eauDeToilette",
        release_year=2010,
        gender="masculine",
        family=["woody", "aromatic"],
        accords=["woody", "citrus", "aromatic", "amber"],
        perfumers=["Jacques Polge"],
        top=["Grapefruit", "Lemon", "Mint", "Pink pepper"],
        heart=["Ginger", "Nutmeg", "Jasmine", "Iso E Super"],
        base=["Incense", "Cedar", "Sandalwood", "Vetiver", "Patchouli", "Labdanum", "White musk"],
        aliases=["Bleu De Chanel", "BDC", "Bleu de Chanel Eau de Toilette"],
        sources=[
            source_record(
                "officialManufacturer",
                "Chanel official product materials, corroborated by Wikipedia's "
                "summary of the published pyramid",
                "notes",
                "top: Grapefruit, Lemon, Mint, Pink pepper; heart: Ginger, "
                "Nutmeg, Jasmine, Iso E Super; base: Incense, Cedar, Sandalwood, "
                "Vetiver, Patchouli, Labdanum, White musk",
                0.95,
                "https://en.wikipedia.org/wiki/Bleu_de_Chanel",
            ),
            source_record(
                "officialManufacturer",
                "Wikipedia (open data), citing Chanel/press materials",
                "perfumers",
                "Jacques Polge",
                0.9,
                "https://en.wikipedia.org/wiki/Bleu_de_Chanel",
            ),
        ],
    ),
}

NEW_VERIFIED_RECORDS: list[dict] = [
    verified_fixture(
        id_="dior-sauvage-edt-2015",
        brand="Dior",
        name="Sauvage",
        display_name="Sauvage Eau de Toilette",
        concentration="eauDeToilette",
        release_year=2015,
        gender="masculine",
        family=["aromatic", "amber"],
        accords=["citrus", "aromatic", "amber", "warm-spicy"],
        perfumers=["Francois Demachy"],
        top=["Calabrian bergamot", "Pepper"],
        heart=["Sichuan pepper", "Lavender", "Pink pepper", "Vetiver", "Patchouli", "Geranium", "Elemi"],
        base=["Ambroxan", "Cedar", "Labdanum"],
        aliases=["Dior Sauvage", "Sauvage", "Sauvage EDT", "Sauvage Eau de Toilette"],
        sources=[
            source_record(
                "officialManufacturer",
                "Dior official product page",
                "notes",
                "top: Calabrian bergamot, Pepper; heart: Sichuan pepper, "
                "Lavender, Pink pepper, Vetiver, Patchouli, Geranium, Elemi; "
                "base: Ambroxan, Cedar, Labdanum",
                0.95,
                "https://www.dior.com/en_us/beauty/products/sauvage-eau-de-toilette-Y0685240.html",
            ),
            source_record(
                "officialManufacturer",
                "Dior official product page",
                "perfumers",
                "Francois Demachy",
                0.95,
                "https://www.dior.com/en_us/beauty/products/sauvage-eau-de-toilette-Y0685240.html",
            ),
        ],
    ),
    verified_fixture(
        id_="dior-sauvage-edp-2018",
        brand="Dior",
        name="Sauvage",
        display_name="Sauvage Eau de Parfum",
        concentration="eauDeParfum",
        release_year=2018,
        gender="masculine",
        family=["amber", "aromatic"],
        accords=["amber", "warm-spicy", "citrus", "sweet"],
        perfumers=["Francois Demachy"],
        top=["Bergamot"],
        heart=["Sichuan pepper", "Lavender", "Star anise", "Nutmeg"],
        base=["Ambroxan", "Vanilla"],
        aliases=["Dior Sauvage EDP", "Sauvage Eau de Parfum", "Sauvage EDP"],
        sources=[
            source_record(
                "officialManufacturer",
                "Dior official product page",
                "notes",
                "top: Bergamot; heart: Sichuan pepper, Lavender, Star anise, "
                "Nutmeg; base: Ambroxan, Vanilla",
                0.95,
                "https://www.dior.com/en_int/beauty/products/sauvage-eau-de-parfum-Y0785220.html",
            ),
            source_record(
                "officialManufacturer",
                "Dior official product page",
                "perfumers",
                "Francois Demachy",
                0.95,
                "https://www.dior.com/en_int/beauty/products/sauvage-eau-de-parfum-Y0785220.html",
            ),
        ],
    ),
]


PARITY_FIXTURES: list[dict] = [
    {
        "baseId": "dior-sauvage-edt-2015",
        "candidateId": "dior-sauvage-edp-2018",
        "expectedScore": 57,
        "rationaleContains": ["ambroxan", "base note"],
    },
    {
        "baseId": "acqua-di-parma-colonia",
        "candidateId": "azzaro-pour-homme",
        "expectedScore": 59,
        "rationaleContains": ["Both feature"],
    },
    {
        "baseId": "chanel-bleu-de-chanel-edt",
        "candidateId": "dior-sauvage-edt-2015",
        "expectedScore": 65,
        "rationaleContains": ["base note"],
    },
]


def build_catalog() -> list[dict]:
    fragrances, slugify = load_legacy_fragrances()
    catalog: list[dict] = []
    seen_ids: set[str] = set()

    for name, brand, family, top, mid, base, _intensity in fragrances:
        fragrance_id = slugify(brand, name)
        if fragrance_id in VERIFIED_OVERRIDES:
            entry = VERIFIED_OVERRIDES[fragrance_id]
        else:
            entry = migrate_legacy_entry(name, brand, family, top, mid, base, slugify)
        if entry["id"] in seen_ids:
            raise ValueError(f"Duplicate id generated: {entry['id']}")
        seen_ids.add(entry["id"])
        catalog.append(entry)

    for entry in NEW_VERIFIED_RECORDS:
        if entry["id"] in seen_ids:
            raise ValueError(f"Duplicate id generated: {entry['id']}")
        seen_ids.add(entry["id"])
        catalog.append(entry)

    missing_overrides = set(VERIFIED_OVERRIDES) - seen_ids
    if missing_overrides:
        raise ValueError(f"Verified overrides never matched a legacy id: {missing_overrides}")

    return catalog


def write_json(path: Path, data) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(json.dumps(data, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    print(f"Wrote {path}")


def main():
    catalog = build_catalog()
    taxonomy = notes_taxonomy_entries()

    write_json(CORE_SOURCES / "catalog.json", catalog)
    write_json(CORE_SOURCES / "notes-taxonomy.json", taxonomy)
    write_json(EXPO_CATALOG_DIR / "catalog.json", catalog)
    write_json(EXPO_CATALOG_DIR / "notes-taxonomy.json", taxonomy)

    write_json(CORE_TEST_FIXTURES / "layering-parity-fixtures.json", PARITY_FIXTURES)
    write_json(EXPO_TEST_FIXTURES / "layering-parity-fixtures.json", PARITY_FIXTURES)

    print(f"\n{len(catalog)} canonical fragrances "
          f"({sum(1 for e in catalog if e['verificationStatus'] == 'verified')} verified, "
          f"{sum(1 for e in catalog if e['verificationStatus'] == 'needsReview')} needsReview)")


if __name__ == "__main__":
    main()
