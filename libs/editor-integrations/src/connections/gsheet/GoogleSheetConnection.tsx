import { FC, useCallback, useState } from 'react';
import { ConnectionProps } from '../types';
import { Divider, Input, UIGoogleSheetConnection } from '@decipad/ui';
import { SheetSelector } from './Subsheets';
import { Loading, OAuthConnections } from '../shared';
import { FromUrl } from './FromUrl';
import styled from '@emotion/styled';
import { assert } from '@decipad/utils';
import { GSheetRunner } from '../../runners';
import { debounce } from 'lodash';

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
