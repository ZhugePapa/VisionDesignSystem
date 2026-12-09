#!/usr/bin/env node
/**
 * 静态状态与焦点环规范巡检脚本
 *
 * 检查 projects/design-system/src：
 * 1. 组件样式中禁止出现未包裹在 `@media (hover: hover)` 中的裸 `:hover`；
 * 2. 禁止残留旧 `--focus-ring-*` 变量；
 * 3. 禁止使用 `outline: ... --color-border-brand` 作为焦点环实现；
 * 4. `.state-*`、`.is-state-*`、`.is-keyboard-active` 过渡类名不得超出既有白名单。
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');
const DESIGN_SYSTEM_SRC = path.join(ROOT, 'projects/design-system/src');
const COMPONENTS_DIR = path.join(DESIGN_SYSTEM_SRC, 'components');

const STATE_CLASS_ALLOWLIST = new Set([
  'ai/VisAiArtifact.vue',
  'ai/VisAiSkill.vue',
  'ai/VisAiThinking.vue',
  'button/VisButton.vue',
  'card/VisCard.vue',
  'link/VisLink.vue',
  'table/VisTableHeader.vue',
  'table/VisTableLink.vue',
  'table/VisTableRow.vue',
  'tabs/VisTabs.vue',
  'tag/VisTag.vue',
  'toggle-button/VisToggleButton.vue',
]);

const IS_STATE_CLASS_ALLOWLIST = new Set([
  'date-picker/VisDatePicker.vue',
  'time-picker/VisTimePicker.vue',
]);

const KEYBOARD_ACTIVE_ALLOWLIST = new Set([
  'dropdown/VisDropdownItem.vue',
]);

function walkFiles(dir, extensions) {
  const results = [];
  if (!fs.existsSync(dir)) return results;

  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.name === 'node_modules' || entry.name === 'dist') continue;
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...walkFiles(fullPath, extensions));
    } else if (extensions.some((ext) => entry.name.endsWith(ext))) {
      results.push(fullPath);
    }
  }
  return results.sort();
}

function countLinesBefore(text, index) {
  let lines = 0;
  for (let i = 0; i < index; i += 1) {
    if (text[i] === '\n') lines += 1;
  }
  return lines;
}

function extractStyleBlocks(content, filePath) {
  if (filePath.endsWith('.css')) {
    return [{ text: content, startLine: 1 }];
  }
  const blocks = [];
  const styleRe = /<style\b[^>]*>([\s\S]*?)<\/style>/gi;
  let match;
  while ((match = styleRe.exec(content)) !== null) {
    const tagOpenEnd = content.indexOf('>', match.index) + 1;
    const startLine = 1 + countLinesBefore(content, tagOpenEnd);
    blocks.push({ text: match[1], startLine });
  }
  return blocks;
}

function stripCssCommentsPreserveLines(css) {
  return css.replace(/\/\*[\s\S]*?\*\//g, (comment) =>
    comment.replace(/[^\n]/g, ' ')
  );
}

function isPositiveHoverMedia(header) {
  if (!/^@media\b/i.test(header)) return false;
  if (/@media\s+not\b/i.test(header)) return false;
  return /\(\s*hover\s*:\s*hover\s*\)/i.test(header);
}

function scanCssBlock(cssText, blockStartLine, relToSrc, relToComponents, violations) {
  const cleaned = stripCssCommentsPreserveLines(cssText);
  const stack = [];
  let buffer = '';
  let bufferStartIdx = 0;
  let inQuote = null;

  const flushDeclaration = (decl, declStartIdx) => {
    const trimmed = decl.trim();
    if (!trimmed) return;
    if (/^outline\s*:/i.test(trimmed) && /--color-border-brand\b/i.test(trimmed)) {
      const line = blockStartLine + countLinesBefore(cleaned, declStartIdx);
      violations.push(
        `[forbidden-outline] ${relToSrc}:${line} 禁止使用 outline + --color-border-brand 作为焦点环`
      );
    }
  };

  for (let i = 0; i < cleaned.length; i += 1) {
    const ch = cleaned[i];
    if (inQuote) {
      if (ch === '\\') {
        buffer += ch + (cleaned[i + 1] ?? '');
        i += 1;
        continue;
      }
      if (ch === inQuote) {
        inQuote = null;
      }
      buffer += ch;
      continue;
    }

    if (ch === '"' || ch === "'") {
      inQuote = ch;
      buffer += ch;
      continue;
    }

    if (ch === '{') {
      const header = buffer.trim();
      const inMediaHover = stack.some((item) => item.kind === 'media-hover');

      if (header && !header.startsWith('@')) {
        if (!inMediaHover) {
          const hoverRe = /:hover(?![a-zA-Z0-9_-])/g;
          let hoverMatch;
          while ((hoverMatch = hoverRe.exec(buffer)) !== null) {
            const absIdx = bufferStartIdx + hoverMatch.index;
            const line = blockStartLine + countLinesBefore(cleaned, absIdx);
            violations.push(
              `[bare-hover] ${relToSrc}:${line} 裸 :hover 未包裹在 @media (hover: hover) 内`
            );
          }
        }

        if (relToComponents) {
          const stateRe = /(?<![a-zA-Z0-9_-])\.(state-[a-z0-9-]+|is-state-[a-z0-9-]+|status-[a-z0-9-]+|is-drag-active|is-keyboard-active)(?![a-zA-Z0-9_-])/g;
          let stateMatch;
          while ((stateMatch = stateRe.exec(buffer)) !== null) {
            const cls = stateMatch[1];
            const absIdx = bufferStartIdx + stateMatch.index;
            const line = blockStartLine + countLinesBefore(cleaned, absIdx);
            if (cls === 'is-drag-active' || cls.startsWith('status-')) {
              violations.push(
                `[disallowed-state-class] ${relToSrc}:${line} 禁止使用过渡类 .${cls}`
              );
            } else if (cls === 'is-keyboard-active') {
              if (!KEYBOARD_ACTIVE_ALLOWLIST.has(relToComponents)) {
                violations.push(
                  `[disallowed-state-class] ${relToSrc}:${line} 新增未在白名单内的 .${cls}`
                );
              }
            } else if (cls.startsWith('is-state-')) {
              if (!IS_STATE_CLASS_ALLOWLIST.has(relToComponents)) {
                violations.push(
                  `[disallowed-state-class] ${relToSrc}:${line} 新增未在白名单内的 .${cls}`
                );
              }
            } else if (cls.startsWith('state-')) {
              if (!STATE_CLASS_ALLOWLIST.has(relToComponents)) {
                violations.push(
                  `[disallowed-state-class] ${relToSrc}:${line} 新增未在白名单内的 .${cls}`
                );
              }
            }
          }
        }
      }

      const kind = isPositiveHoverMedia(header)
        ? 'media-hover'
        : header.startsWith('@')
          ? 'at'
          : 'rule';
      stack.push({ kind, header });
      buffer = '';
      bufferStartIdx = i + 1;
      continue;
    }

    if (ch === ';') {
      flushDeclaration(buffer, bufferStartIdx);
      buffer = '';
      bufferStartIdx = i + 1;
      continue;
    }

    if (ch === '}') {
      flushDeclaration(buffer, bufferStartIdx);
      stack.pop();
      buffer = '';
      bufferStartIdx = i + 1;
      continue;
    }

    if (!buffer && /\s/.test(ch)) {
      bufferStartIdx = i + 1;
      continue;
    }
    buffer += ch;
  }
}

function main() {
  const violations = [];
  const allSrcFiles = walkFiles(DESIGN_SYSTEM_SRC, ['.vue', '.css', '.ts']);

  for (const filePath of allSrcFiles) {
    const content = fs.readFileSync(filePath, 'utf8');
    const relToSrc = path.relative(DESIGN_SYSTEM_SRC, filePath).replaceAll(path.sep, '/');
    const isComponentFile = filePath.startsWith(COMPONENTS_DIR + path.sep);
    const relToComponents = isComponentFile
      ? path.relative(COMPONENTS_DIR, filePath).replaceAll(path.sep, '/')
      : null;

    // 检查旧 --focus-ring-* 变量残留（仅允许 tokens.css 中 @deprecated 兼容别名定义本身）
    const lines = content.split('\n');
    const oldTokenRe = /--focus-ring-[a-zA-Z0-9_-]*/g;
    let tokenMatch;
    while ((tokenMatch = oldTokenRe.exec(content)) !== null) {
      const token = tokenMatch[0];
      const line = 1 + countLinesBefore(content, tokenMatch.index);
      const isDeprecatedAliasDef =
        relToSrc === 'styles/tokens.css' &&
        (token === '--focus-ring-brand' ||
          token === '--focus-ring-danger' ||
          token === '--focus-ring-field-brand' ||
          token === '--focus-ring-field-danger') &&
        lines[line - 1]?.trimStart().startsWith(`${token}:`);
      if (!isDeprecatedAliasDef) {
        violations.push(
          `[legacy-focus-ring-token] ${relToSrc}:${line} 发现旧变量 ${token}`
        );
      }
    }

    // 检查组件样式中的裸 :hover、outline + border-brand、非白名单过渡状态类
    if (filePath.endsWith('.vue') || filePath.endsWith('.css')) {
      const blocks = extractStyleBlocks(content, filePath);
      for (const block of blocks) {
        scanCssBlock(
          block.text,
          block.startLine,
          relToSrc,
          relToComponents,
          violations
        );
      }
    }
  }

  if (violations.length > 0) {
    console.error(
      `状态与焦点环静态巡检失败，共发现 ${violations.length} 处问题:\n` +
        violations.map((item) => `  - ${item}`).join('\n')
    );
    process.exit(1);
  }

  console.log(
    `状态与焦点环静态巡检通过（已检查 ${allSrcFiles.length} 个文件：0 裸 :hover，0 旧 --focus-ring-*，0 禁用 outline，过渡状态类未超出白名单）。`
  );
}

main();
