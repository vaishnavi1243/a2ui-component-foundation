import {
  ComponentType,
  VegaLiteFieldType,
  VegaLiteMark,
  type VegaLiteChartComponent,
} from '../types';

// Test fixture only: ARKA's Revenue by Business Unit rows as the analytics operation produced them.
export const REVENUE_BY_UNIT: VegaLiteChartComponent = {
  id: 'vl',
  type: ComponentType.VegaLiteChart,
  title: 'Revenue by business unit',
  unit: 'INR million',
  mark: VegaLiteMark.Bar,
  encoding: {
    x: { field: 'businessUnit', type: VegaLiteFieldType.Nominal, title: 'Business unit' },
    y: { field: 'revenue', type: VegaLiteFieldType.Quantitative, title: 'Revenue' },
  },
  data: [
    { businessUnit: 'BU-01', revenue: '1420.245' },
    { businessUnit: 'BU-02', revenue: '2475.705' },
    { businessUnit: 'BU-03', revenue: '1903.656' },
  ],
};
