import { useEffect } from 'react';

/**
 * Keeps one constructable stylesheet adopted by the document while `css` is non-empty, replacing it when the text
 * changes and removing it on unmount. Adopted sheets sit after the page's own sheets, so these rules win a tie, and
 * no `<style>` element is ever written into the page.
 */
export const useAdoptedSheet = (css: string | null) => {
  useEffect(() => {
    if (!css || typeof CSSStyleSheet === 'undefined' || !('replaceSync' in CSSStyleSheet.prototype))
      return undefined;
    const sheet = new CSSStyleSheet();
    sheet.replaceSync(css);
    document.adoptedStyleSheets = [...document.adoptedStyleSheets, sheet];
    return () => {
      document.adoptedStyleSheets = document.adoptedStyleSheets.filter((item) => item !== sheet);
    };
  }, [css]);
};
