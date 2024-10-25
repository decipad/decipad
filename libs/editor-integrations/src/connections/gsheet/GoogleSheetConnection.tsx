import { FC } from 'react';
import { ConnectionProps } from '../types';
import { Divider, Input, UIGoogleSheetConnection } from '@decipad/ui';
import { SheetSelector } from './Subsheets';
import { Loading, OAuthConnections } from '../shared';
import { FromUrl } from './FromUrl';
import styled from '@emotion/styled';
import { assert } from '@decipad/utils';
import { GSheetRunner } from '../../runners';
import { debounce } from 'lodash';

export const GoogleSheetConnection: FC<ConnectionProps> = (props) => {
  assert(props.runner instanceof GSheetRunner);
  const { runner } = props;

  const run = debounce(() => {
    props.onRun();
  }, 600);

  return (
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
        <Input
          label="Range"
          variant="small"
          pattern="([A-z]+\d+):([A-z]+\d+)"
          onChange={(v) => {
            const value = v.currentTarget.value.toUpperCase();
            const range = GSheetRunner.parseRange(value);
            if (!range) return;
            runner.setOptions({
              importer: { ...runner.options.importer, range },
            });
            run();
          }}
        />
      </InputsWrapper>
    </UIGoogleSheetConnection>
  );
};

const InputsWrapper = styled.section({
  display: 'grid',
  gridTemplateColumns: 'max-content 1fr',
  alignItems: 'center',
  gap: '8px',
});
