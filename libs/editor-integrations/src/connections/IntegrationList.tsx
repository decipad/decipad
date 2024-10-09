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
    description: 'Use JavaScript to work with data from APIs',
    type: 'codeconnection',
    enabled: true,
  },
  {
    icon: <ThumbnailSql />,
    title: 'SQL',
    description: 'Access data from SQL databases with simple queries',
    type: 'mysql',
    enabled: true,
  },
  {
    icon: <ThumbnailNotion />,
    title: 'Notion',
    description: 'Connect your Notion databases to Decipad',
    type: 'notion',
    enabled: true,
  },
  {
    icon: <ThumbnailGoogleSheet />,
    title: 'Google Sheets',
    description: 'Import and analyze data from Google Sheets',
    type: 'gsheets',
    enabled: true,
  },
  {
    icon: <ThumbnailGoogleSheet />,
    title: 'CSV',
    description: 'Retrieve your CSV data and use it in Decipad',
    type: 'csv',
    enabled: true,
  },
];
