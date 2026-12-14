import { createComponentImplementation, type ReactCatalogComponent } from '@a2ui/react';
import { Catalog } from '@a2ui/web_core';
import { RENDERER_COMPONENT_NAMES } from './rendererNames';
import { RENDERERS, type Render } from './registry';

/** The A2UI protocol version these renderers and the processor speak. */
export const PROTOCOL_VERSION = '1.0';

/** Why a catalogue document cannot be built into a catalogue. */
export enum CatalogueMismatch {
  NotACatalogue = 'NOT_A_CATALOGUE',
  IncompatibleProtocol = 'INCOMPATIBLE_PROTOCOL',
  MissingRenderer = 'MISSING_RENDERER',
  MissingDefinition = 'MISSING_DEFINITION',
}

/** Thrown when a catalogue document and the renderers do not describe the same components. */
export class CatalogueMismatchError extends Error {
  readonly reason: CatalogueMismatch;
  readonly problems: readonly string[];

  constructor(reason: CatalogueMismatch, problems: readonly string[]) {
    super(problems.join('; '));
    this.name = 'CatalogueMismatchError';
    this.reason = reason;
    this.problems = problems;
  }
}

/** A catalogue document as a service publishes it: an object with a protocol version, an id and components. */
export interface CatalogueDocument {
  catalogId: string;
  protocolVersion: string;
  components: object;
  [key: string]: unknown;
}

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

/** Refuses a value that is not a catalogue document of this package's protocol version. */
export const assertCatalogueDocument: (
  document: unknown,
) => asserts document is CatalogueDocument = (document) => {
  if (
    !isRecord(document) ||
    typeof document.catalogId !== 'string' ||
    !isRecord(document.components)
  ) {
    throw new CatalogueMismatchError(CatalogueMismatch.NotACatalogue, [
      'the document has no catalogId or components',
    ]);
  }
  if (document.protocolVersion !== PROTOCOL_VERSION) {
    throw new CatalogueMismatchError(CatalogueMismatch.IncompatibleProtocol, [
      `the catalogue speaks A2UI protocol ${String(document.protocolVersion)}; this package supports ${PROTOCOL_VERSION}`,
    ]);
  }
};

/** The renderers a catalogue is built from, by component name. Pass your own table to add components. */
export type RendererTable = Readonly<Record<string, Render>>;

/**
 * Builds a catalogue from a document: each component's definition comes from the document (the SDK derives its
 * schema from the JSON), each renderer comes from `renderers`, and they are joined by component name. The
 * document must list exactly the components there are renderers for: a definition with no renderer could not be
 * drawn, and a renderer with no definition is unreachable.
 *
 * Fetching, pinning and hashing a document is the caller's concern (it is not this package's); pass only a
 * document you have already verified.
 *
 * @throws CatalogueMismatchError when the document is not a catalogue, speaks another protocol version, or does
 *   not list exactly the components `renderers` covers.
 */
export const buildCatalog = (
  document: CatalogueDocument,
  renderers: RendererTable = RENDERERS,
): Catalog<ReactCatalogComponent> => {
  assertCatalogueDocument(document);
  const defined = Object.keys(document.components);
  const unrendered = defined.filter((name) => !(name in renderers));
  if (unrendered.length > 0) {
    throw new CatalogueMismatchError(
      CatalogueMismatch.MissingRenderer,
      unrendered.map((name) => `component ${name} has no renderer`),
    );
  }
  const undefinedHere = Object.keys(renderers).filter((name) => !defined.includes(name));
  if (undefinedHere.length > 0) {
    throw new CatalogueMismatchError(
      CatalogueMismatch.MissingDefinition,
      undefinedHere.map((name) => `component ${name} is missing`),
    );
  }
  const definitions = Catalog.fromJson(document, PROTOCOL_VERSION);
  const implementations = [...definitions.components.values()].map((definition) => {
    const render = renderers[definition.name];
    if (!render) {
      throw new CatalogueMismatchError(CatalogueMismatch.MissingRenderer, [
        `component ${definition.name} has no renderer`,
      ]);
    }
    return createComponentImplementation(definition, render);
  });
  return new Catalog<ReactCatalogComponent>(
    document.catalogId,
    PROTOCOL_VERSION,
    implementations,
    [],
  );
};

/** The component names the built-in renderers cover; a catalogue built with them must list exactly these. */
export const RENDERER_NAMES: readonly string[] = RENDERER_COMPONENT_NAMES;
