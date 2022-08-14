import { css } from '@emotion/react';
import { ComponentProps, FC } from 'react';
import { Calculations, Table } from '../../icons';
import { InlineMenu } from '../../organisms';
import { orange100, orange300, orange500, setCssVar } from '../../primitives';

const iconStyles = css({
  ...setCssVar('iconBackgroundColor', orange100.rgb),
  ...setCssVar('backgroundColor', orange300.rgb),
  ...setCssVar('currentTextColor', orange500.rgb),
});

const groups = [
  {
    items: [
      {
        command: 'import',
        title: 'Import',
        description: 'Import data from Google Sheets',
        icon: <Table css={iconStyles} />,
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
