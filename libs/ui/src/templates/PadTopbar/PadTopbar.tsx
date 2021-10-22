import { css } from '@emotion/react';
import Tippy from '@tippyjs/react';
import { FC, useState } from 'react';
import { Avatar, Button } from '../../atoms';
import { LeftArrow, Slash } from '../../icons';
import {
  cssVar,
  grey100,
  p12Bold,
  p12Regular,
  p14Medium,
  p14Regular,
  p15Medium,
} from '../../primitives';

const workspaceNameStyles = css(p15Medium, {
  marginLeft: '0.5rem',
  color: cssVar('weakTextColor'),
});

const padNameStyles = css(p15Medium, {
  color: cssVar('currentTextColor'),
});

const avatarTooltipRole = css(p12Regular, {
  opacity: 0.5,
  marginTop: '3px',
  color: 'white',
});

const users = [
  {
    name: 'Fabio Santos',
    permission: 'Viewer',
  },
  {
    name: 'Nuno Job',
    permission: 'Viewer',
  },
  {
    name: 'Ahmed Elsakaan',
    permission: 'Admin',
  },
];

export const PadTopbar = (): ReturnType<FC> => {
  const [shareMenuOpen, setShareMenuOpen] = useState(false);
  return (
    <div
      css={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
      }}
    >
      <div css={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
        <button
          css={{
            width: '32px',
            height: '32px',
            backgroundColor: '#ebf0f7',
            borderRadius: '9999px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <span
            css={{ width: '20px', height: '20px', display: 'inline-block' }}
          >
            <LeftArrow />
          </span>
        </button>
        <button css={workspaceNameStyles}>Ahmed's Workspace</button>
        <div
          css={{
            width: '12px',
            height: '12px',
            display: 'inline-block',
            marginBottom: '6px',
          }}
        >
          <Slash />
        </div>
        <h2 css={padNameStyles}>Use of funds</h2>
      </div>
      <div
        css={{
          display: 'flex',
          alignItems: 'center',
          gap: '1rem',
        }}
      >
        <div>
          {users.map((user) => (
            <Tippy
              key={user.name}
              theme="deci"
              content={
                <div css={{ textAlign: 'center' }}>
                  <h2 css={css(p12Bold, { color: 'white' })}>{user.name}</h2>
                  <p css={avatarTooltipRole}>{user.permission}</p>
                </div>
              }
            >
              <div
                css={{
                  width: '28px',
                  height: '28px',
                  display: 'inline-block',
                  marginLeft: '-6px',
                  borderRadius: '9999px',
                  border: '1px solid white',
                }}
              >
                <Avatar
                  name={user.name}
                  primary={user.permission !== 'Admin'}
                />
              </div>
            </Tippy>
          ))}
        </div>
        <div css={{ position: 'relative' }}>
          <Button onClick={() => setShareMenuOpen(!shareMenuOpen)}>
            Share
          </Button>
          <div
            css={{
              position: 'absolute',
              right: 0,
              top: 50,
              background: 'white',
              border: '1px solid',
              borderColor: grey100.rgb,
              width: '350px',
              padding: '20px',
              borderRadius: '6px',
              display: shareMenuOpen ? 'inline-block' : 'none',
              boxShadow:
                '0px 1px 2px rgba(119, 126, 137, 0.02), 0px 2px 12px rgba(119, 126, 137, 0.08)',
            }}
          >
            <p css={css(p14Medium)}>Share public link</p>
            <p css={css(p14Regular, { marginTop: '6px', opacity: '0.8' })}>
              Enable to share links with the public
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
