import { ComponentProps, FC } from 'react';
import { Calculations, Import } from '../../icons';
import { InlineMenu } from '../../organisms';

const groups = [
  {
    items: [
      {
        command: 'import',
        title: 'Import',
        description: 'Import data from Google Sheets',
        icon: <Import />,
        enabled: true,
        extraSearchTerms: ['import', 'google', 'sheets'],
      },
      {
        command: 'connect',
        title: 'Connect',
        description: 'Connect to live data from Google Sheets',
        icon: <Calculations />,
        enabled: true,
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
