import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import pinned from '../../tests/fixtures/a2ui-analytics-catalog.v1.json';
import {
  A2uiSurface,
  BASIC_COMPONENT_NAMES,
  RENDERER_NAMES,
  buildBasicCatalog,
  buildCatalog,
  buildFoundationCatalog,
  createProcessor,
  kindOfComponent,
  RendererKind,
  type CatalogueDocument,
} from './index';

const DOCUMENT: CatalogueDocument = pinned;
const SURFACE_ID = 'basic';

type Component = Record<string, unknown> & { id: string; component: string };

/** Draws `components` on a surface of the combined catalogue; returns the processor, the surface and the actions sent. */
const draw = async (components: Component[], dataModel: Record<string, unknown> = {}) => {
  const catalog = buildFoundationCatalog(DOCUMENT);
  const actions: unknown[] = [];
  const processor = createProcessor(catalog, (action) => {
    actions.push(action);
  });
  processor.processMessages([
    {
      version: '1.0',
      createSurface: {
        surfaceId: SURFACE_ID,
        catalogId: catalog.id,
        sendDataModel: false,
        components,
        dataModel,
      },
    },
  ] as never);
  const surface = processor.model.surfacesMap.get(SURFACE_ID);
  if (!surface) throw new Error('no surface');
  const view = render(<A2uiSurface surface={surface} />);
  return { ...view, surface, actions };
};

const text = (id: string, value: string): Component => ({ id, component: 'Text', text: value });

describe('the official Basic Catalog', () => {
  it('has 18 components, each with a renderer, and the combined catalogue lists them plus the custom ones', () => {
    expect(BASIC_COMPONENT_NAMES).toHaveLength(18);
    const names = [...buildFoundationCatalog(DOCUMENT).components.keys()];
    for (const name of BASIC_COMPONENT_NAMES) expect(names).toContain(name);
    expect(names).toHaveLength(BASIC_COMPONENT_NAMES.length + RENDERER_NAMES.length - 2);
    expect([...buildBasicCatalog().components.keys()].sort()).toEqual(
      [...BASIC_COMPONENT_NAMES].sort(),
    );
  });

  it('leaves the analytics-only catalogue exactly as it was (the 16 are not in its table)', () => {
    const analytics = [...buildCatalog(DOCUMENT).components.keys()];
    expect(analytics).toHaveLength(RENDERER_NAMES.length);
    expect(analytics).not.toContain('Row');
  });

  it('reports the kind of every component: the 18 are core, custom ones keep theirs', () => {
    for (const name of BASIC_COMPONENT_NAMES) expect(kindOfComponent(name)).toBe(RendererKind.Core);
    expect(kindOfComponent('KpiCard')).toBe(RendererKind.Analytics);
    expect(kindOfComponent('VegaLiteChart')).toBe(RendererKind.Extension);
  });

  it('still accepts a Column and Text written for the analytics catalogue', async () => {
    await draw([{ id: 'root', component: 'Column', children: ['t'] }, text('t', 'Hello')]);
    expect(await screen.findByText('Hello')).toBeTruthy();
  });

  it('lays out Row, List and Card children', async () => {
    await draw([
      { id: 'root', component: 'Row', children: ['list', 'card'], justify: 'spaceBetween' },
      { id: 'list', component: 'List', children: ['a', 'b'] },
      { id: 'card', component: 'Card', child: 'c' },
      text('a', 'Alpha'),
      text('b', 'Beta'),
      text('c', 'Inside the card'),
    ]);
    expect(await screen.findByText('Alpha')).toBeTruthy();
    expect(screen.getByText('Beta')).toBeTruthy();
    expect(within(screen.getByTestId('a2ui-card')).getByText('Inside the card')).toBeTruthy();
    expect(screen.getByTestId('a2ui-root').className).toContain('justify-between');
  });

  it('switches Tabs panels by click and by arrow key', async () => {
    const user = userEvent.setup();
    await draw([
      {
        id: 'root',
        component: 'Tabs',
        tabs: [
          { title: 'One', child: 'p1' },
          { title: 'Two', child: 'p2' },
        ],
      },
      text('p1', 'Panel one'),
      text('p2', 'Panel two'),
    ]);
    expect(await screen.findByText('Panel one')).toBeTruthy();
    expect(screen.queryByText('Panel two')).toBeNull();
    await user.click(screen.getByRole('tab', { name: 'Two' }));
    expect(await screen.findByText('Panel two')).toBeTruthy();
    screen.getByRole('tab', { name: 'Two' }).focus();
    await user.keyboard('{ArrowLeft}');
    expect(await screen.findByText('Panel one')).toBeTruthy();
  });

  it('opens a Modal from its trigger and closes it with Escape and the close button', async () => {
    const user = userEvent.setup();
    const { actions } = await draw([
      { id: 'root', component: 'Modal', trigger: 'open', content: 'body' },
      { id: 'open', component: 'Button', child: 'label', action: { event: { name: 'opened' } } },
      text('label', 'Open'),
      text('body', 'Dialog text'),
    ]);
    expect(screen.queryByRole('dialog')).toBeNull();
    await user.click(await screen.findByRole('button', { name: 'Open' }));
    expect(within(screen.getByRole('dialog')).getByText('Dialog text')).toBeTruthy();
    expect(actions).toHaveLength(1);
    await user.keyboard('{Escape}');
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
    await user.click(screen.getByRole('button', { name: 'Open' }));
    await user.click(screen.getByRole('button', { name: 'Close' }));
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  it('sends a Button action with its context', async () => {
    const user = userEvent.setup();
    const { actions } = await draw([
      {
        id: 'root',
        component: 'Button',
        child: 'label',
        action: { event: { name: 'export', context: { format: 'csv' } } },
      },
      text('label', 'Export'),
    ]);
    await user.click(await screen.findByRole('button', { name: 'Export' }));
    expect(actions).toHaveLength(1);
    expect(JSON.stringify(actions[0])).toContain('"format":"csv"');
  });

  it('draws Divider, a named Icon and a custom svgPath Icon', async () => {
    await draw([
      { id: 'root', component: 'Column', children: ['d', 'i', 'c'] },
      { id: 'd', component: 'Divider' },
      { id: 'i', component: 'Icon', name: 'home' },
      { id: 'c', component: 'Icon', name: { svgPath: 'M0 0h24v24H0z' } },
    ]);
    expect(await screen.findByRole('separator')).toBeTruthy();
    const icons = screen.getAllByRole('img');
    expect(icons).toHaveLength(2);
    expect(icons[0]?.querySelector('path')?.getAttribute('d')).toContain('M3 9');
    expect(icons[1]?.querySelector('path')?.getAttribute('d')).toBe('M0 0h24v24H0z');
  });

  it('shows an Image for a web URL and a placeholder for an unsafe one', async () => {
    await draw([
      { id: 'root', component: 'Column', children: ['ok', 'bad'] },
      {
        id: 'ok',
        component: 'Image',
        url: 'https://example.com/a.png',
        description: 'Chart photo',
      },
      { id: 'bad', component: 'Image', url: 'javascript:alert(1)' },
    ]);
    const image = await screen.findByAltText('Chart photo');
    expect(image.getAttribute('src')).toBe('https://example.com/a.png');
    expect(screen.getByText('Image unavailable')).toBeTruthy();
  });

  it('draws Video and AudioPlayer with native controls, and refuses a file: URL', async () => {
    const { container } = await draw([
      { id: 'root', component: 'Column', children: ['v', 'a', 'x'] },
      { id: 'v', component: 'Video', url: 'https://example.com/v.mp4' },
      { id: 'a', component: 'AudioPlayer', url: 'https://example.com/a.mp3', description: 'Clip' },
      { id: 'x', component: 'Video', url: 'file:///etc/passwd' },
    ]);
    await screen.findByText('Clip');
    expect(container.querySelector('video')?.getAttribute('src')).toBe('https://example.com/v.mp4');
    expect(container.querySelector('audio')?.hasAttribute('controls')).toBe(true);
    expect(screen.getByText('Video unavailable')).toBeTruthy();
  });

  it('writes a TextField, CheckBox, Slider and DateTimeInput back to the data model', async () => {
    const user = userEvent.setup();
    const { surface } = await draw(
      [
        { id: 'root', component: 'Column', children: ['name', 'agree', 'pct', 'day'] },
        { id: 'name', component: 'TextField', label: 'Name', value: { '@path': '/name' } },
        { id: 'agree', component: 'CheckBox', label: 'Agree', value: { '@path': '/agree' } },
        {
          id: 'pct',
          component: 'Slider',
          label: 'Percent',
          min: 0,
          max: 100,
          value: { '@path': '/pct' },
        },
        {
          id: 'day',
          component: 'DateTimeInput',
          label: 'Day',
          enableDate: true,
          value: { '@path': '/day' },
        },
      ],
      { name: 'Acme', agree: false, pct: 10, day: '2026-12-01' },
    );
    const field = await screen.findByLabelText('Name');
    expect((field as HTMLInputElement).value).toBe('Acme');
    await user.clear(field);
    await user.type(field, 'Bolt');
    await waitFor(() => expect(surface.dataModel.get('/name')).toBe('Bolt'));
    await user.click(screen.getByLabelText('Agree'));
    await waitFor(() => expect(surface.dataModel.get('/agree')).toBe(true));
    const slider = screen.getByLabelText('Percent') as HTMLInputElement;
    expect(slider.value).toBe('10');
    fireChange(slider, '40');
    await waitFor(() => expect(surface.dataModel.get('/pct')).toBe(40));
    const day = screen.getByLabelText('Day') as HTMLInputElement;
    expect(day.type).toBe('date');
    fireChange(day, '2026-12-25');
    await waitFor(() => expect(surface.dataModel.get('/day')).toBe('2026-12-25'));
  });

  it('keeps a TextField with a literal value responsive to typing', async () => {
    const user = userEvent.setup();
    await draw([{ id: 'root', component: 'TextField', label: 'Note', value: 'hi' }]);
    const field = (await screen.findByLabelText('Note')) as HTMLInputElement;
    await user.type(field, '!');
    expect(field.value).toBe('hi!');
  });

  it('picks one option or several in a ChoicePicker and writes the list back', async () => {
    const user = userEvent.setup();
    const options = [
      { label: 'North', value: 'north' },
      { label: 'South', value: 'south' },
    ];
    const { surface } = await draw(
      [
        { id: 'root', component: 'Column', children: ['one', 'many'] },
        {
          id: 'one',
          component: 'ChoicePicker',
          label: 'Unit',
          options,
          value: { '@path': '/one' },
        },
        {
          id: 'many',
          component: 'ChoicePicker',
          label: 'Units',
          variant: 'multipleSelection',
          options,
          value: { '@path': '/many' },
        },
      ],
      { one: ['north'], many: [] },
    );
    const radios = await screen.findAllByRole('radio');
    expect((radios[0] as HTMLInputElement).checked).toBe(true);
    await user.click(radios[1] as HTMLElement);
    await waitFor(() => expect(surface.dataModel.get('/one')).toEqual(['south']));
    const boxes = screen.getAllByRole('checkbox');
    await user.click(boxes[0] as HTMLElement);
    await user.click(boxes[1] as HTMLElement);
    await waitFor(() => expect(surface.dataModel.get('/many')).toEqual(['north', 'south']));
  });

  it('filters ChoicePicker options when it is filterable', async () => {
    const user = userEvent.setup();
    await draw([
      {
        id: 'root',
        component: 'ChoicePicker',
        label: 'Unit',
        filterable: true,
        options: [
          { label: 'North', value: 'north' },
          { label: 'South', value: 'south' },
        ],
        value: [],
      },
    ]);
    await user.type(await screen.findByLabelText('Filter'), 'sou');
    expect(screen.queryByText('North')).toBeNull();
    expect(screen.getByText('South')).toBeTruthy();
  });
});

const fireChange = (input: HTMLInputElement, value: string) => {
  const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')?.set;
  setter?.call(input, value);
  input.dispatchEvent(new Event('input', { bubbles: true }));
};

vi.mock('vega-embed', () => ({ default: vi.fn(async () => ({ finalize: () => undefined })) }));
