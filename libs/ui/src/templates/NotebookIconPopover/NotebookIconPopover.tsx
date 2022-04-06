import { css } from '@emotion/react';
import * as Popover from '@radix-ui/react-popover';
import { FC } from 'react';
import { Divider } from '../../atoms';
import { Close, Folder } from '../../icons';
import {
  blue500,
  brand500,
  grey100,
  grey500,
  orange500,
  purple500,
  red500,
  teal500,
} from '../../primitives';

const wrapper = css({
  marginTop: '48px',
  marginBottom: '24px',
});

const triggerStyles = css({
  width: '36px',
  height: '36px',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  backgroundColor: brand500.rgb,
  padding: '6px',
  borderRadius: '6px',
});

export const NotebookIconPopover = (): ReturnType<FC> => {
  return (
    <Popover.Root>
      <Popover.Trigger>
        <div css={wrapper}>
          <div css={triggerStyles}>
            <Folder />
          </div>
        </div>
      </Popover.Trigger>
      <Popover.Content
        style={{
          border: '1px solid',
          borderColor: grey100.rgb,
          background: 'white',
          padding: '12px',
          borderRadius: '6px',
          minWidth: '250px',
        }}
      >
        <div
          css={{
            display: 'flex',
            justifyContent: 'space-between',
          }}
        >
          <h1>Pick a style</h1>
          <Popover.Close style={{ width: '24px', height: '24px' }}>
            <Close />
          </Popover.Close>
        </div>
        <div css={{ padding: '12px 0' }}>
          <Divider />
        </div>
        <div css={{ display: 'flex', gap: '12px' }}>
          <div
            css={{
              width: '24px',
              height: '24px',
              borderRadius: '9999px',
              background: red500.rgb,
            }}
          />
          <div
            css={{
              width: '24px',
              height: '24px',
              borderRadius: '9999px',
              background: brand500.rgb,
            }}
          />
          <div
            css={{
              width: '24px',
              height: '24px',
              borderRadius: '9999px',
              background: blue500.rgb,
            }}
          />
          <div
            css={{
              width: '24px',
              height: '24px',
              borderRadius: '9999px',
              background: teal500.rgb,
            }}
          />
          <div
            css={{
              width: '24px',
              height: '24px',
              borderRadius: '9999px',
              background: orange500.rgb,
            }}
          />
          <div
            css={{
              width: '24px',
              height: '24px',
              borderRadius: '9999px',
              background: purple500.rgb,
            }}
          />
          <div
            css={{
              width: '24px',
              height: '24px',
              borderRadius: '9999px',
              background: grey500.rgb,
            }}
          />
        </div>
        <Popover.Arrow stroke={grey100.rgb} fill="white" />
      </Popover.Content>
    </Popover.Root>
  );
};
