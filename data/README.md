# Shared learning data

This folder is the COSYgames mirror of learning data owned by
[COSYdictionary](https://cosylanguages.github.io/COSYdictionary/). It is not game code.

- Games load these files at runtime.
- The per-game `manifest.json` marks these files with `"scope": "shared"`.
- Do not add a new game-specific data file here without a COSYdictionary decision. If
  the data belongs to one game and is not part of the COSYdictionary vocabulary, put
  it inside that game's folder instead.
- `node scripts/sync-from-cosydictionary.js` refreshes the mirror. Do not edit the
  mirrored files by hand.

See [`docs/ARCHITECTURE.md`](../docs/ARCHITECTURE.md) for the game isolation
contract.
