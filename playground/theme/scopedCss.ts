/**
 * An imported stylesheet for the playground preview, confined to the preview root. Confinement is CSS `@scope`, so a
 * selector can only match inside the preview and nothing imported can reach the playground controls or the host
 * page. The CSS is rebuilt from the browser's own parse of the file (a constructable stylesheet), never by pasting
 * the text into a rule, so nothing in it can close its block and write a rule outside the scope.
 */

/** The attribute on the preview root that every scoped rule hangs from. */
export const SCOPE_ATTRIBUTE = 'data-pg-scope';
const ROOT = `[${SCOPE_ATTRIBUTE}]`;

/** Prefix for names an imported file declares globally (@keyframes, @font-face), so they cannot replace the host's. */
const NAME_PREFIX = 'pgimp-';

/** Largest file accepted. */
export const MAX_IMPORT_BYTES = 512 * 1024;

export interface ImportedCss {
  name: string;
  size: number;
  /** The scoped stylesheet text that is applied. */
  css: string;
  warnings: string[];
  /** How many top-level rules the file contains. */
  rules: number;
}

/** Whether this browser can confine styles to the preview (CSS `@scope` and constructable stylesheets). */
export const scopeSupported = (): boolean =>
  typeof CSSStyleSheet !== 'undefined' &&
  'replaceSync' in CSSStyleSheet.prototype &&
  'CSSScopeRule' in globalThis;

const escapePattern = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/** `:root`, `html` and `body` in an imported file mean the preview root here. */
const retarget = (selectorText: string): string =>
  selectorText.replace(/(^|[\s,>+~(])(:root|html|body)(?![\w-])/gi, '$1:scope');

/** Rules that are global by nature, so they sit outside the scope; every other rule goes inside it. */
const isHoisted = (rule: CSSRule): boolean =>
  rule instanceof CSSFontFaceRule || rule instanceof CSSKeyframesRule;

const unquote = (family: string) => family.trim().replace(/^["']|["']$/g, '');

/** Removes comments and string contents, keeping line breaks so positions still map to lines. */
const blankedOut = (text: string): string =>
  // One pass, so a "/*" inside a string is not a comment and a quote inside a comment is not a string.
  text.replace(/\/\*[\s\S]*?\*\/|"(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*'/g, (m) =>
    m.replace(/[^\n]/g, ' '),
  );

/**
 * Throws a readable error when the text is not a well-formed stylesheet. The browser's own parser silently drops
 * what it cannot read, so this checks the structure first: braces must balance, there must be at least one rule,
 * and every top-level block must have been understood as a rule.
 */
export const assertWellFormed = (text: string, parsedRules: number): void => {
  if (text.trim() === '') throw new Error('The file is empty.');
  const clean = blankedOut(text);
  const lineOf = (index: number) => clean.slice(0, index).split('\n').length;
  const open: number[] = [];
  let blocks = 0;
  for (let i = 0; i < clean.length; i += 1) {
    if (clean[i] === '{') {
      if (open.length === 0) blocks += 1;
      open.push(i);
    } else if (clean[i] === '}') {
      if (open.length === 0) throw new Error(`Unexpected "}" on line ${lineOf(i)}.`);
      open.pop();
    }
  }
  if (open.length > 0)
    throw new Error(`The block opened on line ${lineOf(open[0] ?? 0)} is never closed with "}".`);
  if (blocks === 0)
    throw new Error(
      'No CSS rules found. Write rules like "selector { property: value; }", for example ":root { --primary: #5c5fd1; }".',
    );
  if (parsedRules < blocks)
    throw new Error(
      `${blocks - parsedRules} of ${blocks} rules could not be read as CSS. Check the selectors and the at-rule names.`,
    );
};

/**
 * Confines a whole stylesheet to the preview. Style, media, supports, layer and container rules go inside
 * `@scope`; `@font-face` and `@keyframes` are global in CSS, so they are lifted out and renamed with a prefix, and
 * the names are rewritten where `animation` and `font-family` use them. `@import` is dropped: a stylesheet may not
 * pull other files in from here.
 */
export const scopeImportedCss = (
  text: string,
): { css: string; warnings: string[]; rules: number } => {
  const warnings: string[] = [];
  const sheet = new CSSStyleSheet();
  sheet.replaceSync(text);
  // Statement at-rules (`@layer a, b;`, `@namespace`) have no block, so they must not offset a dropped rule.
  const blockRules = Array.from(sheet.cssRules).filter(
    (rule) => !rule.cssText.trimEnd().endsWith(';'),
  );
  assertWellFormed(text, blockRules.length);
  const renames = new Map<string, string>();
  const hoisted: string[] = [];
  for (const rule of Array.from(sheet.cssRules)) {
    if (rule instanceof CSSKeyframesRule) {
      renames.set(rule.name, `${NAME_PREFIX}${rule.name}`);
    } else if (rule instanceof CSSFontFaceRule) {
      const family = unquote(rule.style.getPropertyValue('font-family'));
      if (family !== '') renames.set(family, `${NAME_PREFIX}${family}`);
    }
  }
  const body = (rules: CSSRuleList): string =>
    Array.from(rules)
      .map((rule): string => {
        if (isHoisted(rule)) return '';
        if (rule instanceof CSSStyleRule) {
          const original = rule.cssText;
          return original.startsWith(rule.selectorText)
            ? retarget(rule.selectorText) + original.slice(rule.selectorText.length)
            : original;
        }
        const grouping = rule as CSSRule & { cssRules?: CSSRuleList };
        if (grouping.cssRules && grouping.cssRules.length > 0) {
          const header = rule.cssText.slice(0, rule.cssText.indexOf('{')).trim();
          return `${header} { ${body(grouping.cssRules)} }`;
        }
        return rule.cssText;
      })
      .join('\n');
  for (const rule of Array.from(sheet.cssRules)) {
    if (rule instanceof CSSKeyframesRule) {
      rule.name = renames.get(rule.name) ?? rule.name;
      hoisted.push(rule.cssText);
    } else if (rule instanceof CSSFontFaceRule) {
      const family = unquote(rule.style.getPropertyValue('font-family'));
      if (renames.has(family)) rule.style.setProperty('font-family', `"${renames.get(family)}"`);
      hoisted.push(rule.cssText);
    }
  }
  let scoped = body(sheet.cssRules);
  if (renames.size > 0) {
    scoped = scoped.replace(
      /(animation-name|animation|font-family|font)(\s*:\s*)([^;{}]+)/gi,
      (_match, property: string, colon: string, value: string) => {
        let next = value;
        for (const [from, to] of renames)
          next = next.replace(
            new RegExp(`(^|[\\s,"'])${escapePattern(from)}(?=$|[\\s,"';])`, 'g'),
            `$1${to}`,
          );
        return `${property}${colon}${next}`;
      },
    );
  }
  if (/@import\b/i.test(text))
    warnings.push('@import lines were ignored: a stylesheet cannot load other files here.');
  return {
    css: `${hoisted.join('\n')}\n@scope (${ROOT}) { ${scoped} }`,
    warnings,
    rules: sheet.cssRules.length,
  };
};
