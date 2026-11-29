/**
 * Convert MDX prose to plain Markdown while leaving fenced code blocks verbatim.
 */
export function cleanMdxToMarkdown(body: string): string {
  const lines = body.split(/\r?\n/);
  const output: string[] = [];
  let fenceChar: '`' | '~' | null = null;
  let fenceLength = 0;
  let skippingImport = false;
  let skippingExportBlock = false;
  let skippingConverter = false;

  const isImportTerminated = (line: string): boolean => {
    const trimmed = line.trim();
    return (
      trimmed.endsWith(';') ||
      /\bfrom\s+['"][^'"]+['"]\s*;?$/.test(trimmed) ||
      /^import\s+['"][^'"]+['"]\s*;?$/.test(trimmed)
    );
  };

  for (const line of lines) {
    if (fenceChar) {
      output.push(line);
      const closeMatch = line.match(new RegExp(`^[ \\t]{0,3}${fenceChar}{${fenceLength},}[ \\t]*$`));
      if (closeMatch) {
        fenceChar = null;
        fenceLength = 0;
      }
      continue;
    }

    const openMatch = line.match(/^[ \t]{0,3}(`{3,}|~{3,})/);
    if (openMatch && !skippingImport && !skippingExportBlock && !skippingConverter) {
      fenceChar = openMatch[1][0] as '`' | '~';
      fenceLength = openMatch[1].length;
      output.push(line);
      continue;
    }

    if (skippingImport) {
      if (isImportTerminated(line)) skippingImport = false;
      continue;
    }

    if (skippingExportBlock) {
      if (/`(?:\s*;)?\s*$/.test(line)) skippingExportBlock = false;
      continue;
    }

    if (skippingConverter) {
      if (line.includes('/>')) {
        skippingConverter = false;
        output.push('_Interactive converter available on the web page._');
      }
      continue;
    }

    if (/^import\s+/.test(line)) {
      if (!isImportTerminated(line)) skippingImport = true;
      continue;
    }

    if (/^export\s+const\s+\w+\s*=\s*`/.test(line)) {
      if (!line.slice(line.indexOf('`') + 1).includes('`')) {
        skippingExportBlock = true;
      }
      continue;
    }

    if (/<Converter\b/.test(line)) {
      if (line.includes('/>')) {
        output.push(
          line.replace(/<Converter\b[^>]*\/>/g, '_Interactive converter available on the web page._'),
        );
      } else {
        skippingConverter = true;
      }
      continue;
    }

    output.push(line);
  }

  // Collapse 3+ consecutive blank lines ONLY outside fenced code blocks.
  const collapsed: string[] = [];
  let inFence: '`' | '~' | null = null;
  let inFenceLen = 0;
  let blankRun = 0;

  for (const line of output) {
    if (inFence) {
      collapsed.push(line);
      if (new RegExp(`^[ \\t]{0,3}${inFence}{${inFenceLen},}[ \\t]*$`).test(line)) {
        inFence = null;
        inFenceLen = 0;
      }
      continue;
    }

    const openMatch = line.match(/^[ \t]{0,3}(`{3,}|~{3,})/);
    if (openMatch) {
      blankRun = 0;
      inFence = openMatch[1][0] as '`' | '~';
      inFenceLen = openMatch[1].length;
      collapsed.push(line);
      continue;
    }

    if (line.trim() === '') {
      blankRun += 1;
      if (blankRun <= 1) collapsed.push('');
    } else {
      blankRun = 0;
      collapsed.push(line);
    }
  }

  return collapsed.join('\n').trim();
}
