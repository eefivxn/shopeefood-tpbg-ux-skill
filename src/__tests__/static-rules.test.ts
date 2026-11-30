import fs from 'node:fs';
import path from 'node:path';
import ts from 'typescript';
import { describe, expect, it } from 'vitest';

function getAllFiles(dirPath: string, arrayOfFiles: string[] = []): string[] {
  const files = fs.readdirSync(dirPath);

  files.forEach((file) => {
    const fullPath = path.join(dirPath, file);
    if (fs.statSync(fullPath).isDirectory()) {
      getAllFiles(fullPath, arrayOfFiles);
    } else {
      arrayOfFiles.push(fullPath);
    }
  });

  return arrayOfFiles;
}

function hasAnyComment(filePath: string): boolean {
  const content = fs.readFileSync(filePath, 'utf-8');
  const isTsx = filePath.endsWith('.tsx');
  const kind = isTsx ? ts.ScriptKind.TSX : ts.ScriptKind.TS;
  const sf = ts.createSourceFile(filePath, content, ts.ScriptTarget.Latest, true, kind);

  let found = false;
  const walk = (node: ts.Node): void => {
    if (found) return;
    const leading = ts.getLeadingCommentRanges(content, node.getFullStart());
    if (leading && leading.length > 0) {
      found = true;
      return;
    }
    const trailing = ts.getTrailingCommentRanges(content, node.getEnd());
    if (trailing && trailing.length > 0) {
      found = true;
      return;
    }
    if (ts.isJsxExpression(node) && node.expression === undefined) {
      found = true;
      return;
    }
    ts.forEachChild(node, walk);
  };
  walk(sf);
  return found;
}

describe('Static Rules Enforcement (F-25)', () => {
  const srcDir = path.resolve(__dirname, '..');
  const allSrcFiles = getAllFiles(srcDir);

  const thisFile = path.resolve(__filename);
  const codeFiles = allSrcFiles.filter((f) => f !== thisFile);

  const intlPattern = 'Int' + 'l.';
  const toLocPattern = '.' + 'to' + 'Local' + 'eString';
  const toFixPattern = '.' + 'to' + 'Fix' + 'ed';
  const darkPattern = 'da' + 'rk:';
  const forbiddenBrandWords = ['Sho' + 'pee', 'Sho' + 'peeFood'];
  const httpPattern = 'ht' + 'tp://';
  const httpsPattern = 'ht' + 'tps://';

  it('scans all src/ files for forbidden global methods, dark variant, external URLs, and brand names', () => {
    for (const filePath of codeFiles) {
      const content = fs.readFileSync(filePath, 'utf-8');

      expect(content.includes(intlPattern), `File ${filePath} contains Intl`).toBe(false);
      expect(content.includes(toLocPattern), `File ${filePath} contains ${'to' + 'Loc' + 'aleString'}`).toBe(false);
      expect(content.includes(toFixPattern), `File ${filePath} contains ${'to' + 'Fix' + 'ed'}`).toBe(false);
      expect(content.includes(darkPattern), `File ${filePath} contains dark variant`).toBe(false);

      for (const brand of forbiddenBrandWords) {
        expect(content.includes(brand), `File ${filePath} contains brand word ${brand}`).toBe(false);
      }

      expect(content.includes(httpPattern), `File ${filePath} contains http protocol`).toBe(false);
      expect(content.includes(httpsPattern), `File ${filePath} contains https protocol`).toBe(false);

      const microFontMatch = /text-\[\s*([0-9]+)px\s*\]/.exec(content);
      if (microFontMatch && microFontMatch[1]) {
        const px = parseInt(microFontMatch[1], 10);
        expect(px < 12, `File ${filePath} contains font class below 12px: text-[${px}px]`).toBe(false);
      }
    }
  });

  it('verifies pure layers (lib, data, state) do not import UI libraries or DOM globals', () => {
    const pureFiles = codeFiles.filter((f) => {
      const rel = path.relative(srcDir, f);
      return rel.startsWith('lib/') || rel.startsWith('data/') || rel.startsWith('state/');
    });

    const forbiddenImports = ['rea' + 'ct', 'rea' + 'ct-dom', 'rea' + 'ct-router-dom', 'luci' + 'de-react'];
    const forbiddenGlobals = ['win' + 'dow', 'docu' + 'ment', 'local' + 'Storage', 'cry' + 'pto'];

    for (const filePath of pureFiles) {
      const content = fs.readFileSync(filePath, 'utf-8');

      for (const imp of forbiddenImports) {
        const importRegex = new RegExp(`from\\s+['"]${imp}['"]`);
        expect(importRegex.test(content), `Pure file ${filePath} imports ${imp}`).toBe(false);
      }

      for (const glob of forbiddenGlobals) {
        const globRegex = new RegExp(`\\b${glob}\\b`);
        expect(globRegex.test(content), `Pure file ${filePath} contains global ${glob}`).toBe(false);
      }
    }
  });

  it('verifies no comments exist in any .ts or .tsx file under src/ or e2e/', () => {
    const e2eDir = path.resolve(__dirname, '../../e2e');
    const targetFiles = [...allSrcFiles, ...getAllFiles(e2eDir)].filter(
      (f) => f.endsWith('.ts') || f.endsWith('.tsx'),
    );

    for (const filePath of targetFiles) {
      expect(hasAnyComment(filePath), `File ${filePath} contains comments`).toBe(false);
    }
  });
});
