import { A2uiSurface } from '../../src/a2ui';
import { SAMPLES, type Sample } from '../../examples/samples';
import { useSurface } from '../useSurface';

interface GallerySection {
  title: string;
  samples: readonly string[];
}

/** The theme gallery: real registered components, grouped as an application would use them. */
const SECTIONS: readonly GallerySection[] = [
  { title: 'Text and layout', samples: ['Text', 'Notice', 'Card', 'Tabs', 'Divider'] },
  {
    title: 'Buttons and inputs',
    samples: ['Button', 'Text field', 'Check box', 'Choice picker', 'Slider'],
  },
  { title: 'Cards and tables', samples: ['KPI card', 'Data table', 'Follow-up button'] },
  {
    title: 'Charts',
    samples: [
      'Bar chart',
      'Line chart',
      'Donut chart',
      'Stacked bar chart',
      'Gauge chart',
      'Waterfall chart',
    ],
  },
  { title: 'Other visualisations', samples: ['Heatmap', 'Treemap', 'Radar chart', 'Bubble chart'] },
];

const noop = () => undefined;

const SampleView = ({ sample }: { sample: Sample }) => {
  const result = useSurface(JSON.stringify(sample.components), noop);
  return (
    <section
      className="min-w-0 rounded-lg border border-border bg-card p-4"
      data-testid={`gallery-sample-${sample.title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`}
    >
      <h3 className="mb-3 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
        {sample.title}
      </h3>
      {result.surface ? <A2uiSurface surface={result.surface} /> : <p>{result.error}</p>}
    </section>
  );
};

export const Gallery = () => (
  <div className="space-y-8" data-testid="theme-gallery">
    {SECTIONS.map((section) => (
      <div key={section.title} className="space-y-3">
        <h2 className="text-xl font-semibold tracking-tight">{section.title}</h2>
        <div className="grid gap-4 md:grid-cols-2">
          {section.samples.map((title) => {
            const sample = SAMPLES.find((entry) => entry.title === title);
            return sample ? <SampleView key={title} sample={sample} /> : null;
          })}
        </div>
      </div>
    ))}
  </div>
);
