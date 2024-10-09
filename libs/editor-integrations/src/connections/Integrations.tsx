import type { ComponentProps } from 'react';
import type { SelectIntegration } from '@decipad/ui';
import {
  ThumbnailCode,
  ThumbnailGoogleSheet,
  ThumbnailNotion,
  ThumbnailSql,
} from '@decipad/ui/src/icons/thumbnail-icons';

export const IntegrationList: ComponentProps<
  typeof SelectIntegration
>['integrations'] = [
  {
    icon: <ThumbnailCode />,
    title: 'Code',
    description:
      'Harness the power of JavaScript to manipulate data from web APIs.',
    type: 'codeconnection',
    enabled: true,
  },
  {
    icon: <ThumbnailSql />,
    title: 'SQL',
    description:
      'Effortlessly access data from SQL databases through simple queries.',
    type: 'mysql',
    enabled: true,
  },
  {
    icon: <ThumbnailNotion />,
    title: 'Notion',
    description: 'Connect your notion databases to decipad.',
    type: 'notion',
    enabled: true,
  },
  {
    icon: <ThumbnailGoogleSheet />,
    title: 'Google sheet',
    description: 'Import, collaborate, and analyze Google Sheets data.',
    type: 'gsheets',
    enabled: true,
  },
  {
    icon: <ThumbnailGoogleSheet />,
    title: 'CSV',
    description: 'Easily retrieve your CSV and use it in Deci.',
    type: 'csv',
    enabled: true,
  },
];
