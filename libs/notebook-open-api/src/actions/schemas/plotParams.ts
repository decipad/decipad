import { z } from 'zod';

export const plotParams = () =>
  z.object({
    markType: z.enum([
      'line',
      'bar',
      'arc',
      'combo',
      'area',
      'point',
      'funnel',
      'radar',
    ]),
    yColumnNames: z.array(z.string()),
    xColumnName: z.string(),

    yAxisLabel: z.string().optional(),
    xAxisLabel: z.string().optional(),

    labelColumnName: z.string().optional(),
    sizeColumnName: z.string().optional(),
    orientation: z.string().optional(),
    barVariant: z.string().optional(),
    lineVariant: z.string().optional(),
    arcVariant: z.string().optional(),
    yColumnChartTypes: z.array(z.string()).optional(),
    grid: z.boolean().optional(),
    startFromZero: z.boolean().optional(),
    mirrorYAxis: z.boolean().optional(),
    flipTable: z.boolean().optional(),
    groupByX: z.boolean().optional(),
    showDataLabel: z.boolean().optional(),
    size: z.enum(['small', 'medium', 'large']).optional(),
  });
