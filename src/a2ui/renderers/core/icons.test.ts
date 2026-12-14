import { describe, expect, it } from 'vitest';
import { basicComponentSchemas } from '../../basicCatalog';
import { ICON_SHAPES } from './icons';

/** The names the specification's Icon accepts, read from its published schema (not copied here). */
const specifiedNames = (): string[] => {
  const schema = basicComponentSchemas().Icon as {
    properties: { name: { oneOf?: { enum?: string[] }[]; anyOf?: { enum?: string[] }[] } };
  };
  const options = schema.properties.name.oneOf ?? schema.properties.name.anyOf ?? [];
  return options.flatMap((option) => option.enum ?? []);
};

describe('the drawn icon set', () => {
  it('has a drawing for every icon name the specification lists', () => {
    const names = specifiedNames();
    expect(names.length).toBeGreaterThan(50);
    expect(names.filter((name) => !(name in ICON_SHAPES))).toEqual([]);
  });

  it('draws nothing it should not: every shape is a non-empty path', () => {
    for (const shapes of Object.values(ICON_SHAPES)) {
      expect(shapes.length).toBeGreaterThan(0);
      for (const shape of shapes) expect(shape.d.length).toBeGreaterThan(3);
    }
  });
});
