import { FC } from 'react';
import { ConnectionProps } from '../types';
import { UIGoogleSheetConnection } from '@decipad/ui';
import { Connections } from './Connections';
import { SheetSelector } from './Subsheets';

export const GoogleSheetConnection: FC<ConnectionProps> = (props) => (
  <UIGoogleSheetConnection>
    <Connections {...props} />
    <SheetSelector {...props} />
  </UIGoogleSheetConnection>
);
