import { css } from '@emotion/react';
import { FC, useState } from 'react';
import { Avatar, BackButton, Button, PadTopbarTooltip } from '../../atoms';
import { PadPath } from '../../molecules';
import { grey100, p14Medium, p14Regular } from '../../primitives';

const topbarWrapperStyles = css({
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'center',
});

const topbarSideStyles = css({
  display: 'flex',
  alignItems: 'center',
  gap: '1rem',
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
    <div css={topbarWrapperStyles}>
      {/* Left side */}
      <div css={topbarSideStyles}>
        <BackButton />
        <PadPath workspaceName="John's Workspace" padName="Use of funds" />
      </div>

      {/* Right side */}
      <div css={topbarSideStyles}>
        <div>
          {users.map((user) => (
            <PadTopbarTooltip
              name={user.name}
              permission={user.permission}
              key={user.name}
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
            </PadTopbarTooltip>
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
