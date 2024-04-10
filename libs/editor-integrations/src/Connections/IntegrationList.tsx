import type { ComponentProps } from 'react';
import { useConnectionStore } from '@decipad/react-contexts';
import { GoogleSheet, MongoDb, OtherSql, WebApi } from '@decipad/ui';
import type { SelectIntegration } from '@decipad/ui';
import { noop } from '@decipad/utils';
import { isFlagEnabled } from '@decipad/feature-flags';
import { Deci } from 'libs/ui/src/icons';

const store = useConnectionStore.getState();
export const IntegrationList: ComponentProps<
  typeof SelectIntegration
>['integrations'] = [
  {
    icon: <img alt="Code Connection" src={WebApi} />,
    title: 'Code',
    description:
      'Harness the power of JavaScript to manipulate data from web APIs.',
    onClick: () => {
      store.Set({ connectionType: 'codeconnection' });
      store.Set({ stage: 'connect' });
    },
    enabled: true,
  },
  {
    icon: <img alt="SQL" src={OtherSql} />,
    title: 'SQL',
    description:
      'Effortlessly access data from SQL databases through simple queries.',
    onClick: () => {
      store.Set({ connectionType: 'mysql' });
      store.Set({ stage: 'connect' });
    },
    enabled: true,
  },
  ...(!isFlagEnabled('NOTION_CONNECTIONS')
    ? []
    : [
        {
          // TODO: add notion icon
          icon: <Deci />,
          title: 'Notion',
          description: 'Connect your notion databases to decipad.',
          onClick: () => {
            store.Set({ connectionType: 'notion' });
            store.Set({ stage: 'connect' });
          },
          enabled: isFlagEnabled('NOTION_CONNECTIONS'),
        },
      ]),
  {
    icon: <img alt="Google Sheet" src={GoogleSheet} />,
    title: 'Google sheet',
    description: 'Import, collaborate, and analyze Google Sheets data.',
    onClick: noop,
    enabled: false,
  },
  {
    icon: <img alt="MongoDB" src={MongoDb} />,
    title: 'MongoDB',
    description: 'Easily retrieve your documents by connecting to MongoDB.',
    onClick: noop,
    enabled: false,
  },
];
