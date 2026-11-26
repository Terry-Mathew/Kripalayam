# Scripture excerpt dataset

The `irv_ml` records in `src/lib/scripture-data.json` are redistributed under Creative Commons Attribution-ShareAlike 4.0: https://creativecommons.org/licenses/by-sa/4.0/ .

Copyright © 2017, 2019 Bridge Communication Systems. Contributor: Bridge Connectivity Solutions Pvt. Ltd. Edition: BCS 2025. Source and reuse terms: https://ebible.org/mal/copyright.htm . Layout whitespace normalized; editorial notes and headings excluded; passage wording unchanged. No publisher endorsement or pastoral approval is implied.

The `web_en` records are World English Bible Classic (2020 stable text), Public Domain: https://ebible.org/eng-web/copyright.htm . The World English Bible name is a trademark of eBible.org. Passage wording is unchanged.

These statements apply to Scripture text, not a purported license granted by a Bible publisher for application code. No RSV-CE or POC text is included.

## Reproduce extraction

Download the two publisher USFX archive URLs recorded in `src/lib/scripture-provenance.json` to a temporary directory as `web-xml.zip` and `irv-xml.zip`. Extract to `web-xml/` and `irv-xml/`, respectively. Verify the archive hashes against the provenance record, then run:

```sh
python3 scripts/import-scripture.py --source-dir /tmp/scripture --output /tmp/reproduced-scripture.json --manifest /tmp/reproduced-sources.json
```

The importer extracts only the selected 35 reference ranges per edition and records per-passage text fingerprints. It does not confer editorial or pastoral approval. Source changes require renewed review before replacing the committed corpus.
