import { FlourishTemplate } from '../types';

/** The host Flourish serves published visualizations from, and the page that credits it. */
export const FLOURISH_EMBED_ORIGIN = 'https://flo.uri.sh';
export const FLOURISH_HOME_URL = 'https://flourish.studio';
export const FLOURISH_ID = /^[0-9]{1,12}$/;
/** How long a frame may take to report it loaded before the chart says it is unavailable. */
export const FLOURISH_LOAD_TIMEOUT_MS = 15000;
export const FLOURISH_CREDIT_TEXT = 'Created with Flourish';
export const FLOURISH_UNAVAILABLE_TEXT =
  'This visualization could not be loaded from Flourish. Try again later.';
export const FLOURISH_FRAME_HEIGHT = 420;
const TEMPLATES: ReadonlySet<string> = new Set(Object.values(FlourishTemplate));

/** Why a reference could not be embedded. */
export enum FlourishProblem {
  BadId = 'bad-id',
  UnknownTemplate = 'unknown-template',
}

export type FlourishEmbed = { ok: true; src: string } | { ok: false; problem: FlourishProblem };

/**
 * The embed address of a published visualization: always the one fixed Flourish host and a numeric id,
 * so a surface can name no other address, scheme or path. A reference that is not a digits-only id or
 * names a template outside the closed list is refused, never embedded.
 */
export const flourishEmbed = (visualizationId: string, template: string): FlourishEmbed => {
  if (!FLOURISH_ID.test(visualizationId)) return { ok: false, problem: FlourishProblem.BadId };
  if (!TEMPLATES.has(template)) return { ok: false, problem: FlourishProblem.UnknownTemplate };
  return { ok: true, src: `${FLOURISH_EMBED_ORIGIN}/visualisation/${visualizationId}/embed` };
};
