import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { parseThemeConfig, resolveTheme } from '../src';
import { BarChartExample, projectTheme } from '../examples/direct-usage/BarChartExample';

describe('the direct-usage example', () => {
  it('rejects a setting that does not exist, so a typo is caught', () => {
    expect(parseThemeConfig({ version: 1, colour: '#0d9488' }).ok).toBe(false);
  });

  it('turns the project styles into the CSS variables the chart reads', () => {
    const variables = resolveTheme(projectTheme).variables;
    expect(variables['--a2ui-bar-chart-height']).toBe('320px');
    expect(variables['--a2ui-bar-chart-color1']).toBe('#0d9488');
  });

  it('renders the chart with its title and unit inside the themed wrapper', () => {
    render(<BarChartExample />);
    expect(screen.getByTestId('revenue-chart')).toBeInTheDocument();
    expect(screen.getByText('Revenue by unit')).toBeInTheDocument();
  });
});
