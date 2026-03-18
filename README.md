# Spanish PCIC Grammar — Structured JSON

Structured JSON data parsed from the [Plan Curricular del Instituto Cervantes (PCIC)](https://cvc.cervantes.es/ensenanza/biblioteca_ele/plan_curricular/), the official curriculum framework for teaching Spanish as a foreign language.

## Why this exists

The PCIC is the gold-standard reference for Spanish language education worldwide — it defines what grammar, functions, and notions belong at each CEFR level (A1–C2). It's what DELE exams, Cervantes centers, and most ELE (Español como Lengua Extranjera) textbooks are built on.

Despite its importance, **no structured, machine-readable version exists**. The data is only available as HTML pages on the Centro Virtual Cervantes (CVC) website. This project fills that gap.

## Data

| File | Description |
|------|-------------|
| `grammar/a1.json` | Grammar points for CEFR A1 |
| `grammar/a2.json` | Grammar points for CEFR A2 |
| `grammar/b1.json` | Grammar points for CEFR B1 |
| `grammar/b2.json` | Grammar points for CEFR B2 |
| `grammar/c1.json` | Grammar points for CEFR C1 |
| `grammar/c2.json` | Grammar points for CEFR C2 |

## Schema

Each grammar point follows this structure:

```json
{
  "id": "gram-a1-001",
  "level": "A1",
  "category": "El sustantivo",
  "subcategory": "Clases de sustantivos",
  "topic": "Nombres propios",
  "description": "Antropónimos: nombres de pila sin artículo",
  "examples": ["María", "Antonio"],
  "notes": "",
  "regional_variants": []
}
```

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

## Contributing

Contributions welcome — especially corrections, missing data, or additional PCIC inventories (functions, notions, pronunciation).
