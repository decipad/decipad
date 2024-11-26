import { FC } from 'react';
import { ConnectionProps } from '../types';
import { Divider, Input, Link, UIGoogleSheetConnection } from '@decipad/ui';
import { Loading, OAuthConnections } from '../shared';
import { FromUrl } from './FromUrl';

export const GoogleSheetConnection: FC<ConnectionProps> = (props) => (
  <UIGoogleSheetConnection>
    <OAuthConnections
      {...props}
      label="Select GSheet Connection"
      provider="gsheets"
    />
    <FromUrl {...props} />
  </UIGoogleSheetConnection>
);
