import { describe, expect, it } from 'vitest';
import followUps from '../../tests/fixtures/a2ui-v1-follow-ups.json';
import { answerAsUpdate } from './inPlace';

describe('answerAsUpdate', () => {
  const [created] = followUps.answered;

  it('re-addresses the new answer to the open surface: data model first, then components', () => {
    const update = answerAsUpdate(followUps.answered, 'open-surface');
    expect(update).toEqual([
      {
        version: '1.0',
        updateDataModel: {
          surfaceId: 'open-surface',
          path: '/',
          value: created?.createSurface.dataModel,
        },
      },
      {
        version: '1.0',
        updateComponents: {
          surfaceId: 'open-surface',
          components: created?.createSurface.components,
        },
      },
    ]);
  });

  it('is null for anything but exactly one createSurface with components, a data model and a catalogue', () => {
    expect(answerAsUpdate([], 's')).toBeNull();
    expect(answerAsUpdate([created, created], 's')).toBeNull();
    expect(answerAsUpdate([{ version: '1.0', deleteSurface: { surfaceId: 'x' } }], 's')).toBeNull();
    expect(answerAsUpdate(['x'], 's')).toBeNull();
    const bare = {
      version: '1.0',
      createSurface: { surfaceId: 'a', catalogId: 'c', components: [] },
    };
    expect(answerAsUpdate([bare], 's')).toBeNull();
    const noCatalogue = { version: '1.0', createSurface: { components: [], dataModel: {} } };
    expect(answerAsUpdate([noCatalogue], 's')).toBeNull();
  });
});
