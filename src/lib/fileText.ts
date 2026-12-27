// Browser-side text extraction for study materials.
// PDF → pdfjs-dist · DOCX/PPTX → jszip + XML text extraction · TXT/MD → direct read.

import * as pdfjsLib from 'pdfjs-dist';
import JSZip from 'jszip';

pdfjsLib.GlobalWorkerOptions.workerSrc = new URL(
  'pdfjs-dist/build/pdf.worker.min.mjs',
  import.meta.url
).toString();

async function pdfText(file: File): Promise<string> {
  const buf = await file.arrayBuffer();
  const doc = await pdfjsLib.getDocument({ data: buf }).promise;
  const pages: string[] = [];
  for (let i = 1; i <= Math.min(doc.numPages, 60); i++) {
    const page = await doc.getPage(i);
    const content = await page.getTextContent();
    const strings = content.items
      .map((it) => ('str' in it ? it.str : ''))
      .join(' ');
    pages.push(strings);
  }
  return pages.join('\n');
}

/** pull human-readable text out of OOXML parts (docx / pptx) */
async function ooxmlText(file: File, kind: 'docx' | 'pptx'): Promise<string> {
  const zip = await JSZip.loadAsync(await file.arrayBuffer());
  const parts: string[] = [];
  const wanted =
    kind === 'docx'
      ? ['word/document.xml']
      : Object.keys(zip.files)
          .filter((n) => /^ppt\/slides\/slide\d+\.xml$/.test(n))
          .sort((a, b) => Number(a.match(/\d+/)![0]) - Number(b.match(/\d+/)![0]));
  for (const name of wanted) {
    const entry = zip.file(name);
    if (!entry) continue;
    const xml = await entry.async('string');
    const text = xml
      .replace(/<a:p[ >]/g, '\n<') // paragraph breaks (pptx)
      .replace(/<w:p[ >]/g, '\n<') // paragraph breaks (docx)
      .replace(/<[^>]+>/g, ' ')
      .replace(/&amp;/g, '&')
      .replace(/&lt;/g, '<')
      .replace(/&gt;/g, '>')
      .replace(/&#?\w+;/g, ' ')
      .replace(/[ \t]+/g, ' ')
      .replace(/\n\s+/g, '\n')
      .trim();
    if (text) parts.push(text);
  }
  return parts.join('\n');
}

export async function extractTextFromFile(file: File): Promise<string> {
  const name = file.name.toLowerCase();
  if (file.type === 'text/plain' || /\.(txt|md)$/i.test(name)) {
    return await file.text();
  }
  if (file.type === 'application/pdf' || name.endsWith('.pdf')) {
    return await pdfText(file);
  }
  if (/\.docx$/i.test(name)) return await ooxmlText(file, 'docx');
  if (/\.pptx$/i.test(name)) return await ooxmlText(file, 'pptx');
  if (/\.(doc|ppt)$/i.test(name)) {
    throw new Error(
      'Legacy .doc/.ppt binaries are not supported in the browser — please save as .docx/.pptx or PDF and re-upload.'
    );
  }
  throw new Error(`Unsupported file type: ${file.name}`);
}
