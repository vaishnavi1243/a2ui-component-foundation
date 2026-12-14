import type { createComponentImplementation } from '@a2ui/react';

/** A component's render function, typed as the SDK's factory takes it (props are resolved A2UI values). */
export type Render = Parameters<typeof createComponentImplementation>[1];

/** The test id of a rendered component: `a2ui-` plus the component's own A2UI id. */
export const testIdOf = (componentId: string): string => `a2ui-${componentId}`;
