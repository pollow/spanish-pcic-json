#!/usr/bin/env node
/**
 * Parse PCIC grammar inventory HTML files into structured JSON.
 *
 * Usage: node parse.mjs
 *
 * Reads raw/*.htm files, outputs grammar/*.json (one per CEFR level).
 */

import { readFileSync, writeFileSync, mkdirSync } from "fs";
import * as cheerio from "cheerio";

const FILES = [
  { path: "raw/gramatica_a1-a2.htm", levels: ["A1", "A2"] },
  { path: "raw/gramatica_b1-b2.htm", levels: ["B1", "B2"] },
  { path: "raw/gramatica_c1-c2.htm", levels: ["C1", "C2"] },
];

/** Extract text content, stripping nested tags but preserving text */
function textContent(el, $) {
  // Get direct text, trim whitespace
  return $(el).text().trim().replace(/\s+/g, " ");
}

/** Extract examples from <em> tags within an element */
function extractExamples($el, $) {
  const examples = [];
  $el.find("> em, > br + em").each((_, em) => {
    const text = $(em).text().trim();
    if (text) examples.push(text);
  });
  return examples;
}

/**
 * Detect regional variants like [Hispanoamérica], [Ecuador y Colombia].
 * Only matches known geographic/regional patterns, not arbitrary bracketed text.
 */
const REGION_KEYWORDS = [
  "hispanoamérica", "hispanoamerica", "américa", "america", "españa",
  "méxico", "mexico", "argentina", "colombia", "ecuador", "perú", "peru",
  "chile", "venezuela", "cuba", "bolivia", "uruguay", "paraguay",
  "república dominicana", "dominicana", "costa rica", "guatemala",
  "honduras", "nicaragua", "panamá", "panama", "el salvador",
  "puerto rico", "río de la plata", "caribe", "centroamérica",
  "sudamérica", "norteamérica", "latinoamérica", "cono sur",
  "zona andina", "zona rioplatense", "antillas",
];

function extractRegionalVariants(text) {
  const variants = [];
  const re = /\[([^\]]+)\]/g;
  let match;
  while ((match = re.exec(text)) !== null) {
    const content = match[1].trim();
    const lower = content.toLowerCase();
    // Skip cross-references like "v. Ortografía..."
    if (lower.startsWith("v.")) continue;
    // Only include if it looks like a geographic/regional marker
    if (REGION_KEYWORDS.some((kw) => lower.includes(kw))) {
      variants.push(content);
    }
  }
  return variants;
}

/**
 * Parse a single <li> element into a grammar point entry.
 * Returns the point + any child points from nested <ul>.
 */
function parseLi($li, $, context) {
  const points = [];

  // Get the direct text of this <li> (before any nested <ul>)
  const clone = $li.clone();
  clone.find("ul, ol").remove(); // remove nested lists to get direct text only
  const rawText = clone.text().trim().replace(/\s+/g, " ");

  // Clean the description: remove examples (em text) and regional markers
  let description = rawText;

  // Extract examples from this <li>'s direct content
  const examples = [];
  // Get em tags that are direct children (not in nested lists)
  const liClone = $li.clone();
  liClone.find("ul, ol").remove();
  liClone.find("em").each((_, em) => {
    const text = $(em).text().trim();
    if (text) examples.push(text);
  });

  // Remove example text from description
  for (const ex of examples) {
    description = description.replace(ex, "");
  }
  // Clean up commas and whitespace left after removing examples
  description = description
    .replace(/\s*,\s*,/g, ",")
    .replace(/\s+/g, " ")
    .replace(/[,\s]+$/, "")
    .replace(/^\s*[,\s]+/, "")
    .trim();

  // Extract regional variants
  const regionalVariants = extractRegionalVariants(rawText);

  // Remove regional markers from description
  for (const rv of regionalVariants) {
    description = description.replace(`[${rv}]`, "").trim();
  }

  // Clean up cross-references [v. ...]
  description = description.replace(/\[v\.\s+[^\]]+\]/gi, "").trim();
  // Clean up remaining artifacts
  description = description.replace(/\s+/g, " ").trim();

  if (description || examples.length > 0) {
    points.push({
      ...context,
      description,
      examples,
      regional_variants: regionalVariants,
    });
  }

  // Process nested <ul> children
  $li.find("> ul > li, > ol > li").each((_, childLi) => {
    const childPoints = parseLi($(childLi), $, {
      ...context,
      description: "", // will be filled
    });
    // For child points, prepend parent description as context
    for (const cp of childPoints) {
      if (description && cp.description && !cp.description.includes(description)) {
        cp.description = `${description}: ${cp.description}`;
      } else if (description && !cp.description) {
        cp.description = description;
      }
      points.push(cp);
    }
  });

  return points;
}

/**
 * Parse a <td> cell containing grammar points for one level.
 */
function parseTd($td, $, category, subcategory, level) {
  const points = [];

  // Process h4 sub-subcategories within the td
  const h4s = $td.find("h4");

  if (h4s.length > 0) {
    h4s.each((_, h4) => {
      const topic = $(h4).text().trim().replace(/^\d+(\.\d+)*\.\s*/, "");

      // Get the content between this h4 and the next h4 (or end of td)
      let $content = $(h4).nextUntil("h4");

      // Find direct <ul> elements after this h4
      $content.filter("ul, ol").each((_, list) => {
        $(list)
          .find("> li")
          .each((_, li) => {
            const liPoints = parseLi($(li), $, {
              level,
              category,
              subcategory,
              topic,
            });
            points.push(...liPoints);
          });
      });

      // Also check for <p> with direct content (not cross-references)
      $content.filter("p").each((_, p) => {
        const text = $(p).text().trim();
        if (text && !text.startsWith("[v.") && !text.startsWith("[V.")) {
          const examples = [];
          $(p)
            .find("em")
            .each((_, em) => {
              const t = $(em).text().trim();
              if (t) examples.push(t);
            });
          if (examples.length > 0 || text.length > 5) {
            points.push({
              level,
              category,
              subcategory,
              topic,
              description: text,
              examples,
              regional_variants: extractRegionalVariants(text),
            });
          }
        }
      });
    });
  } else {
    // No h4s — just direct <ul> content
    $td.find("> ul > li, > ol > li").each((_, li) => {
      const liPoints = parseLi($(li), $, {
        level,
        category,
        subcategory,
        topic: "",
      });
      points.push(...liPoints);
    });
  }

  return points;
}

function parseFile(filePath, levelPair) {
  const html = readFileSync(filePath, "utf-8");
  const $ = cheerio.load(html);

  const allPoints = { [levelPair[0]]: [], [levelPair[1]]: [] };

  // Find all h2 (top-level categories)
  $("h2").each((_, h2) => {
    const category = $(h2).text().trim().replace(/^\d+\.\s*/, "");

    // Find all tables after this h2 until the next h2
    const tables = $(h2).nextUntil("h2", "table");

    // Also find h3 subcategory headings
    const h3s = $(h2).nextUntil("h2", "h3");
    const h3Map = new Map();
    h3s.each((_, h3) => {
      // Find the table immediately following this h3
      const tableId = $(h3).attr("id")?.replace("_3", "t");
      if (tableId) {
        h3Map.set(tableId, $(h3).text().trim().replace(/^\d+(\.\d+)*\.\s*/, ""));
      }
    });

    tables.each((_, table) => {
      const tableId = $(table).attr("id");
      const caption = $(table).find("caption").text().trim().replace(/^\d+(\.\d+)*\.\s*/, "");
      const subcategory = caption || h3Map.get(tableId) || "";

      // Get the two td cells (level 1 and level 2)
      const tds = $(table).find("tbody td");
      if (tds.length >= 1) {
        const td1Points = parseTd($(tds[0]), $, category, subcategory, levelPair[0]);
        allPoints[levelPair[0]].push(...td1Points);
      }
      if (tds.length >= 2) {
        const td2Points = parseTd($(tds[1]), $, category, subcategory, levelPair[1]);
        allPoints[levelPair[1]].push(...td2Points);
      }
    });
  });

  return allPoints;
}

// --- Main ---

mkdirSync("grammar", { recursive: true });

const stats = {};

for (const { path, levels } of FILES) {
  console.log(`Parsing ${path}...`);
  const result = parseFile(path, levels);

  for (const level of levels) {
    const points = result[level];

    // Assign IDs
    points.forEach((p, i) => {
      p.id = `gram-${level.toLowerCase()}-${String(i + 1).padStart(3, "0")}`;
    });

    const outPath = `grammar/${level.toLowerCase()}.json`;
    writeFileSync(outPath, JSON.stringify(points, null, 2), "utf-8");
    stats[level] = points.length;
    console.log(`  ${level}: ${points.length} grammar points → ${outPath}`);
  }
}

console.log("\nSummary:");
console.log(JSON.stringify(stats, null, 2));
console.log(`Total: ${Object.values(stats).reduce((a, b) => a + b, 0)} grammar points`);
