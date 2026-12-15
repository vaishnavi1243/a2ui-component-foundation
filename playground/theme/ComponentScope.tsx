import { useLayoutEffect, useRef, type ReactNode } from 'react';
import { componentVariables, type ThemeConfig } from '../../src';
import { SCOPE_ATTRIBUTE } from './scopedCss';

/**
 * Applies one component's style overrides to the elements inside it only. The playground uses it so styling a
 * component changes the preview of that component, not the rest of the page; an application gets the same values
 * for every instance from `ThemeProvider`.
 */
export const ComponentScope = ({
  config,
  componentKey,
  children,
}: {
  config: ThemeConfig;
  componentKey: string | null;
  children: ReactNode;
}) => {
  const element = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const target = element.current;
    if (!target) return undefined;
    const only =
      componentKey && config.components[componentKey]
        ? { [componentKey]: config.components[componentKey] }
        : {};
    const variables = componentVariables({ ...config, components: only });
    for (const [name, value] of Object.entries(variables)) target.style.setProperty(name, value);
    return () => {
      for (const name of Object.keys(variables)) target.style.removeProperty(name);
    };
  }, [config, componentKey]);
  return (
    <div
      ref={element}
      data-testid="component-scope-root"
      // Text inherits its colour and font from the nearest ancestor that sets them, so restate them here: tokens
      // defined inside the preview (an imported theme) then reach the text, not only the elements that read them.
      style={{
        color: 'var(--foreground)',
        fontFamily: 'var(--font-sans, var(--font-family-sans))',
      }}
      {...{ [SCOPE_ATTRIBUTE]: '' }}
    >
      {children}
    </div>
  );
};
