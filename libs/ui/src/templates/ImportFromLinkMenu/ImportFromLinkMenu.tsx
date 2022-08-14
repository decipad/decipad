import { ComponentProps, FC } from 'react';
import { Actions, Table } from '../../icons';
import { InlineMenu } from '../../organisms';

const groups = [
  {
    title: 'Data import',
    items: [
      {
        command: 'import',
        title: 'Import',
        description: 'Import data from Google Sheets',
        icon: <Table />,
        enabled: true,
        extraSearchTerms: ['import', 'google', 'sheets'],
      },
      {
        command: 'connect',
        title: 'Connect',
        description: 'Connect to live data from Google Sheets',
        icon: <Actions />,
        enabled: false,
        extraSearchTerms: ['connect', 'live'],
      },
    ],
  },
];

type ImportFromLinkMenuProps = Pick<
  ComponentProps<typeof InlineMenu>,
  'onExecute' | 'search'
>;

export const ImportFromLinkMenu: FC<ImportFromLinkMenuProps> = (props) => {
  return <InlineMenu {...props} groups={groups} />;
};
