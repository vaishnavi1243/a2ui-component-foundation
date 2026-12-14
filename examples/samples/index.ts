import { SAMPLES, type A2uiComponentJson } from './samples';

export { SAMPLES, SampleGroup } from './samples';
export type { A2uiComponentJson, Sample } from './samples';

/** The `createSurface` message that draws `components` as one surface of `catalogId`. */
export const surfaceMessages = (
  catalogId: string,
  surfaceId: string,
  components: readonly A2uiComponentJson[],
) => [
  {
    version: '1.0',
    createSurface: { surfaceId, catalogId, sendDataModel: false, components, dataModel: {} },
  },
];

export const SAMPLE_COMPONENT_NAMES: readonly string[] = [
  ...new Set(SAMPLES.map((sample) => sample.component)),
];
