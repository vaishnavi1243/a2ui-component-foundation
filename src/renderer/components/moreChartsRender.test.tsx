import { render, screen, waitFor } from '@testing-library/react';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { ComponentType } from '../types';
import {
  BubbleChartPart,
  BulletChartPart,
  BumpChartPart,
  RadarChartPart,
  SankeyChartPart,
  SunburstChartPart,
} from './moreChartParts';
import { BarRaceChartPart, YouDrawItChartPart } from './interactiveChartParts';

// No chart mock here: every new chart type must init and take its option with the registered ECharts pieces.
const SIZE = 400;
const sizes = ['clientWidth', 'clientHeight'] as const;

// jsdom lays nothing out; ECharts needs a non-zero host to place a sankey.
beforeAll(() => {
  for (const name of sizes)
    Object.defineProperty(HTMLElement.prototype, name, { configurable: true, value: SIZE });
});
afterAll(() => {
  for (const name of sizes) Reflect.deleteProperty(HTMLElement.prototype, name);
});

describe('new charts draw with the real ECharts setup', () => {
  it('mounts each chart without throwing', async () => {
    render(
      <>
        <BulletChartPart
          testId="a"
          part={{
            id: 'a',
            type: ComponentType.BulletChart,
            title: 'T',
            unit: 'u',
            rows: [{ label: 'R', actual: '1', target: '2', ranges: ['3'] }],
          }}
        />
        <RadarChartPart
          testId="b"
          part={{
            id: 'b',
            type: ComponentType.RadarChart,
            title: 'T',
            unit: 'u',
            axes: [
              { name: 'x', max: '10' },
              { name: 'y', max: '10' },
              { name: 'z', max: '10' },
            ],
            profiles: [{ name: 'p', values: ['1', '2', '3'] }],
          }}
        />
        <BubbleChartPart
          testId="c"
          part={{
            id: 'c',
            type: ComponentType.BubbleChart,
            title: 'T',
            unit: 'u',
            xLabel: 'x',
            yLabel: 'y',
            sizeLabel: 's',
            points: [{ label: 'p', x: '1', y: '2', size: '3' }],
          }}
        />
        <SankeyChartPart
          testId="d"
          part={{
            id: 'd',
            type: ComponentType.SankeyChart,
            title: 'T',
            unit: 'u',
            nodes: [
              { id: 'a', label: 'A' },
              { id: 'b', label: 'B' },
            ],
            links: [{ source: 'a', target: 'b', value: '3' }],
          }}
        />
        <BumpChartPart
          testId="e"
          part={{
            id: 'e',
            type: ComponentType.BumpChart,
            title: 'T',
            categories: ['Q1', 'Q2'],
            series: [{ name: 'A', ranks: [1, 2] }],
          }}
        />
        <SunburstChartPart
          testId="f"
          part={{
            id: 'f',
            type: ComponentType.SunburstChart,
            title: 'T',
            unit: 'u',
            nodes: [
              { id: 'a', parent: null, label: 'A', value: '3' },
              { id: 'b', parent: 'a', label: 'B', value: '1' },
            ],
          }}
        />
        <BarRaceChartPart
          testId="g"
          part={{
            id: 'g',
            type: ComponentType.BarRaceChart,
            title: 'T',
            unit: 'u',
            frames: [{ period: '1', entries: [{ label: 'A', value: '1' }] }],
          }}
        />
        <YouDrawItChartPart
          testId="h"
          part={{
            id: 'h',
            type: ComponentType.YouDrawItChart,
            title: 'T',
            unit: 'u',
            seriesName: 's',
            categories: ['a', 'b'],
            points: ['1', '2'],
            revealFrom: 1,
          }}
        />
      </>,
    );
    for (const id of ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h']) {
      await waitFor(() =>
        expect(screen.getByTestId(`${id}-canvas`).querySelector('svg')).not.toBeNull(),
      );
    }
  });
});
