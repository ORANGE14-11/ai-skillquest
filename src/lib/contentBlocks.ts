// ── lightweight lesson markup → ContentBlock[] (V4) ─────────────────────────
// Teachers write lessons in plain text with a few conventions:
//   # Heading            → section heading
//   - item / 1. item     → bullet / numbered list (consecutive lines group)
//   ```python ... ```    → code block (language optional on the fence line)
//   > text               → highlighted note / callout
//   | a | b |  table…    → table (pipe rows; second row of dashes is the separator)
//   plain lines          → paragraphs (blank line separates)
// Everything else stays a normal paragraph, so old plain-text lessons still work.

import type { ContentBlock } from '@/data/courses';

export function parseLessonMarkup(text: string): ContentBlock[] {
  const lines = text.replace(/\r\n/g, '\n').split('\n');
  const blocks: ContentBlock[] = [];
  let para: string[] = [];
  let list: { items: string[]; ordered: boolean } | null = null;
  let table: { head: string[]; rows: string[][] } | null = null;

  const flushPara = () => {
    if (para.length) {
      blocks.push({ t: 'p', text: para.join(' ').trim() });
      para = [];
    }
  };
  const flushList = () => {
    if (list) {
      blocks.push({ t: 'list', items: list.items, ordered: list.ordered });
      list = null;
    }
  };
  const flushTable = () => {
    if (table) {
      blocks.push({ t: 'table', head: table.head, rows: table.rows });
      table = null;
    }
  };
  const flushAll = () => {
    flushPara();
    flushList();
    flushTable();
  };

  for (let i = 0; i < lines.length; i++) {
    const raw = lines[i];
    const line = raw.trimEnd();

    // fenced code block
    if (line.trimStart().startsWith('```')) {
      flushAll();
      const lang = line.trim().slice(3).trim() || 'text';
      const buf: string[] = [];
      i++;
      while (i < lines.length && !lines[i].trimStart().startsWith('```')) {
        buf.push(lines[i]);
        i++;
      }
      blocks.push({ t: 'code', lang, snippet: buf.join('\n') });
      continue;
    }

    // table row
    if (line.trimStart().startsWith('|')) {
      flushPara();
      flushList();
      const cells = line
        .trim()
        .replace(/^\||\|$/g, '')
        .split('|')
        .map((c) => c.trim());
      if (cells.every((c) => /^:?-{2,}:?$/.test(c))) continue; // separator row
      if (!table) table = { head: cells, rows: [] };
      else table.rows.push(cells);
      continue;
    }
    flushTable();

    // heading
    const h = line.match(/^(#{1,3})\s+(.*)$/);
    if (h) {
      flushAll();
      blocks.push({ t: 'h', text: h[2].trim() });
      continue;
    }

    // note / callout
    if (line.startsWith('> ')) {
      flushAll();
      blocks.push({ t: 'note', text: line.slice(2).trim() });
      continue;
    }

    // list items
    const ul = line.match(/^[-*]\s+(.*)$/);
    const ol = line.match(/^\d+[.)]\s+(.*)$/);
    if (ul || ol) {
      flushPara();
      const ordered = !!ol;
      const item = (ul ?? ol)![1].trim();
      if (!list) list = { items: [], ordered };
      if (list.ordered !== ordered) flushList();
      list!.items.push(item);
      continue;
    }
    flushList();

    // blank line → paragraph break
    if (!line.trim()) {
      flushPara();
      continue;
    }

    para.push(line.trim());
  }
  flushAll();
  return blocks;
}
