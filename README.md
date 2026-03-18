# Spanish PCIC Grammar — Structured JSON

Structured JSON data parsed from the [Plan Curricular del Instituto Cervantes (PCIC)](https://cvc.cervantes.es/ensenanza/biblioteca_ele/plan_curricular/), the official curriculum framework for teaching Spanish as a foreign language.

## Why this exists

The PCIC is the gold-standard reference for Spanish language education worldwide — it defines what grammar, functions, and notions belong at each CEFR level (A1–C2). It's what DELE exams, Cervantes centers, and most ELE (Español como Lengua Extranjera) textbooks are built on.

Despite its importance, **no structured, machine-readable version exists**. The data is only available as HTML pages on the Centro Virtual Cervantes (CVC) website. This project fills that gap.

## Data

**2,523 grammar points** across 6 CEFR levels, parsed on 2026-03-17.

| File | Level | Points |
|------|-------|--------|
| `grammar/a1.json` | A1 (Beginner) | 247 |
| `grammar/a2.json` | A2 (Elementary) | 360 |
| `grammar/b1.json` | B1 (Intermediate) | 407 |
| `grammar/b2.json` | B2 (Upper Intermediate) | 540 |
| `grammar/c1.json` | C1 (Advanced) | 530 |
| `grammar/c2.json` | C2 (Mastery) | 439 |

15 grammar categories: El sustantivo, El adjetivo, El artículo, Los demostrativos, Los posesivos, Los cuantificadores, El pronombre, El adverbio, El verbo, El sintagma nominal, El sintagma adjetival, El sintagma verbal, La oración simple, Oraciones compuestas por coordinación, Oraciones compuestas por subordinación.

## Schema

Each grammar point follows this structure:

```json
{
  "id": "gram-a1-002",
  "level": "A1",
  "category": "El sustantivo",
  "subcategory": "Clases de sustantivos",
  "topic": "Nombres propios",
  "description": "Antropónimos: Nombres de pila sin artículo",
  "examples": ["María", "Antonio"],
  "regional_variants": []
}
```

| Field | Description |
|-------|-------------|
| `id` | Unique ID: `gram-{level}-{seq}` |
| `level` | CEFR level (A1–C2) |
| `category` | Top-level grammar category (15 total) |
| `subcategory` | Section within category |
| `topic` | Specific grammar topic |
| `description` | What the learner should know |
| `examples` | Example words/phrases in Spanish |
| `regional_variants` | Geographic regions where variants apply (e.g., "Hispanoamérica", "México") |

## Source

All data is derived from the publicly available [Plan Curricular del Instituto Cervantes — Gramática](https://cvc.cervantes.es/ensenanza/biblioteca_ele/plan_curricular/niveles/02_gramatica_inventario_a1-a2.htm), published by the [Instituto Cervantes](https://www.cervantes.es/) and hosted on the [Centro Virtual Cervantes (CVC)](https://cvc.cervantes.es/).

## Attribution & Legal

This dataset is a structured representation of factual classification data (which grammar points belong to which CEFR levels) from the PCIC. The original work is © Instituto Cervantes. This project:

- Credits Instituto Cervantes as the sole authority and source
- Restructures publicly available factual data into a machine-readable format
- Is intended for educational and research purposes
- Does not reproduce the PCIC's explanatory prose or extended commentary
- Follows the precedent of similar projects (e.g., [EGP](https://github.com/ninja33/EGP) for English Grammar Profile)

If you are the rights holder and have concerns, please open an issue.

## License

The structured JSON files in this repository are released under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Attribution must include Instituto Cervantes as the original source.

## Regenerating

The parser script is included. To re-parse from source HTML:

```bash
npm install
node parse.mjs
```

Raw HTML files are in `raw/` (gitignored). Download them from the CVC:
- [A1–A2](https://cvc.cervantes.es/ensenanza/biblioteca_ele/plan_curricular/niveles/02_gramatica_inventario_a1-a2.htm)
- [B1–B2](https://cvc.cervantes.es/ensenanza/biblioteca_ele/plan_curricular/niveles/02_gramatica_inventario_b1-b2.htm)
- [C1–C2](https://cvc.cervantes.es/ensenanza/biblioteca_ele/plan_curricular/niveles/02_gramatica_inventario_c1-c2.htm)

## Contributing

Contributions welcome — especially corrections, missing data, or additional PCIC inventories (functions, notions, pronunciation).
