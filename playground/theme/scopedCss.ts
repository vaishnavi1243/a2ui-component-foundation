/**
 * Custom styling for the playground preview: free-form declarations and an imported stylesheet, both confined to
 * the preview root. Confinement is CSS `@scope`, so a selector can only match inside the preview and nothing the user
 * types or imports can reach the playground controls or the host page. The CSS is always rebuilt from the browser's
 * own parse of the input (a probe element for declarations, a constructable stylesheet for files), never by pasting
 * user text into a rule, so a value cannot close its block and write a rule outside the scope.
 */

/** The attribute on the preview root that every scoped rule hangs from. */
export const SCOPE_ATTRIBUTE = 'data-pg-scope';
const ROOT = `[${SCOPE_ATTRIBUTE}]`;

/** Prefix for names an imported file declares globally (@keyframes, @font-face), so they cannot replace the host's. */
const NAME_PREFIX = 'pgimp-';

/** Largest file accepted. */
export const MAX_IMPORT_BYTES = 512 * 1024;

export interface CustomRule {
  id: string;
  /** A selector inside the preview; empty means the preview root itself. */
  selector: string;
  property: string;
  value: string;
}

export interface ImportedCss {
  name: string;
  size: number;
  /** The scoped stylesheet text that is applied. */
  css: string;
  warnings: string[];
}

/** Whether this browser can confine styles to the preview (CSS `@scope` and constructable stylesheets). */
export const scopeSupported = (): boolean =>
  typeof CSSStyleSheet !== 'undefined' &&
  'replaceSync' in CSSStyleSheet.prototype &&
  'CSSScopeRule' in globalThis;

const PROPERTY_NAME = /^(--[\w-]+|-?[a-z][a-z-]*)$/i;
const IMPORTANT = /\s*!\s*important\s*$/i;

/** One accepted declaration as the browser serialises it, or null when the browser does not take it. */
export const declarationOf = (property: string, value: string): string | null => {
  const name = property.trim();
  const text = value.trim();
  if (!PROPERTY_NAME.test(name) || text === '') return null;
  const probe = document.createElement('div');
  const important = IMPORTANT.test(text);
  probe.style.setProperty(name, text.replace(IMPORTANT, ''), important ? 'important' : '');
  const serialised = probe.style.cssText.trim();
  // One declaration only: a value carrying a `;` or `}` is refused by the parser, so it never gets this far.
  return serialised !== '' && !serialised.slice(0, -1).includes(';') ? serialised : null;
};

/** A selector that matches inside the preview, as the browser reads it; empty selects the root. */
export const selectorOf = (selector: string): string | null => {
  const text = selector.trim();
  if (text === '') return ':scope';
  if (/[{};@]/.test(text)) return null;
  try {
    document.createDocumentFragment().querySelector(text);
  } catch {
    return null;
  }
  return text;
};

export interface RuleCheck {
  id: string;
  selectorOk: boolean;
  declarationOk: boolean;
}

/** Which rows the browser accepts, so the editor can mark the ones that apply to nothing. */
export const checkRules = (rules: readonly CustomRule[]): RuleCheck[] =>
  rules.map((rule) => ({
    id: rule.id,
    selectorOk: selectorOf(rule.selector) !== null,
    declarationOk: declarationOf(rule.property, rule.value) !== null,
  }));

/** The scoped stylesheet for the custom rows; rows the browser rejects are left out. */
export const customRulesToCss = (rules: readonly CustomRule[]): string => {
  const blocks: string[] = [];
  for (const rule of rules) {
    const selector = selectorOf(rule.selector);
    const declaration = declarationOf(rule.property, rule.value);
    if (selector !== null && declaration !== null) blocks.push(`${selector} { ${declaration} }`);
  }
  return blocks.length === 0 ? '' : `@scope (${ROOT}) { ${blocks.join('\n')} }`;
};

const escapePattern = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/** `:root`, `html` and `body` in an imported file mean the preview root here. */
const retarget = (selectorText: string): string =>
  selectorText.replace(/(^|[\s,>+~(])(:root|html|body)(?![\w-])/gi, '$1:scope');

/** Rules that are global by nature, so they sit outside the scope; every other rule goes inside it. */
const isHoisted = (rule: CSSRule): boolean =>
  rule instanceof CSSFontFaceRule || rule instanceof CSSKeyframesRule;

const unquote = (family: string) => family.trim().replace(/^["']|["']$/g, '');

/**
 * Confines a whole stylesheet to the preview. Style, media, supports, layer and container rules go inside
 * `@scope`; `@font-face` and `@keyframes` are global in CSS, so they are lifted out and renamed with a prefix, and
 * the names are rewritten where `animation` and `font-family` use them. `@import` is dropped: a stylesheet may not
 * pull other files in from here.
 */
export const scopeImportedCss = (text: string): { css: string; warnings: string[] } => {
  const warnings: string[] = [];
  const sheet = new CSSStyleSheet();
  sheet.replaceSync(text);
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
  if (sheet.cssRules.length === 0 && text.trim() !== '')
    warnings.push('No CSS rules were found in this file.');
  return { css: `${hoisted.join('\n')}\n@scope (${ROOT}) { ${scoped} }`, warnings };
};
