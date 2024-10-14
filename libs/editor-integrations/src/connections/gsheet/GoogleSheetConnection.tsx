import { FC } from 'react';
import { ConnectionProps } from '../types';
import { Divider, Input, UIGoogleSheetConnection } from '@decipad/ui';
import { SheetSelector } from './Subsheets';
import { Loading, OAuthConnections } from '../shared';
import { FromUrl } from './FromUrl';
import styled from '@emotion/styled';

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
    <Divider />
    <InputsWrapper>
      <Input label="Range" variant="small" />
    </InputsWrapper>
  </UIGoogleSheetConnection>
);

const InputsWrapper = styled.section({
  display: 'grid',
  gridTemplateColumns: 'max-content 1fr',
  alignItems: 'center',
  gap: '8px',
});
