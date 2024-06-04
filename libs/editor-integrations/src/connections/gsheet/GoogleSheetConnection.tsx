import { FC } from 'react';
import { ConnectionProps } from '../types';
import { UIGoogleSheetConnection } from '@decipad/ui';
import { SheetSelector } from './Subsheets';
import { Loading, OAuthConnections } from '../shared';

export const GoogleSheetConnection: FC<ConnectionProps> = (props) => (
  <UIGoogleSheetConnection>
    <OAuthConnections
      {...props}
      label="Select GSheet Connection"
      provider="gsheets"
    />
    <SheetSelector {...props} />
    <Loading />
  </UIGoogleSheetConnection>
);
