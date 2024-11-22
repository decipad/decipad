import { FC } from 'react';
import { ConnectionProps } from '../types';
import { Divider, Input, Link, UIGoogleSheetConnection } from '@decipad/ui';
import { Loading, OAuthConnections } from '../shared';
import { FromUrl } from './FromUrl';
import styled from '@emotion/styled';
import { assert } from '@decipad/utils';
import { debounce } from 'lodash';
import { GSheetRunner } from '@decipad/notebook-tabs';

export const GoogleSheetConnection: FC<ConnectionProps> = (props) => (
  <UIGoogleSheetConnection>
    <OAuthConnections
      {...props}
      label="Select GSheet Connection"
      provider="gsheets"
    />
    <SheetSelector {...props} />
    <Divider />
    <FromUrl {...props} />
    <Loading info={props.info} />
  </UIGoogleSheetConnection>
);
