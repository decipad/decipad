import { Collapse } from '@chakra-ui/react';
import { css } from '@emotion/react';
import { FC, useState } from 'react';
import { CopyToClipboard } from 'react-copy-to-clipboard';
import { BackButton, Button, Toggle } from '../../atoms';
import { Link } from '../../icons';
import { PadPath } from '../../molecules';
import { PadUsers } from '../../organisms';
import {
  grey100,
  grey300,
  grey400,
  p13Regular,
  p14Medium,
  p14Regular,
} from '../../primitives';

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

export const PadTopbar = (): ReturnType<FC> => {
  const [shareMenuOpen, setShareMenuOpen] = useState(false);
  const [shareLinkVisible, setShareLinkVisible] = useState(false);

  return (
    <div css={topbarWrapperStyles}>
      {/* Left side */}
      <div css={topbarSideStyles}>
        <BackButton />
        <PadPath workspaceName="John's Workspace" padName="Use of funds" />
      </div>

      {/* Right side */}
      <div css={topbarSideStyles}>
        <PadUsers
          users={[
            { name: 'Doe John', permission: 'Viewer' },
            { name: 'John Doe', permission: 'Admin' },
          ]}
        />
        <div css={{ position: 'relative' }}>
          <Button onClick={() => setShareMenuOpen(!shareMenuOpen)}>
            Share
          </Button>
          <div
            css={{
              position: 'absolute',
              zIndex: 999,
              right: 0,
              top: 50,
              background: 'white',
              border: '1px solid',
              borderColor: grey100.rgb,
              width: '350px',
              padding: '20px',
              borderRadius: '6px',
              display: shareMenuOpen ? 'block' : 'none',
              boxShadow:
                '0px 1px 2px rgba(119, 126, 137, 0.02), 0px 2px 12px rgba(119, 126, 137, 0.08)',
            }}
          >
            <div
              css={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
              }}
            >
              <div>
                <p css={css(p14Medium)}>Share public link</p>
                <p css={css(p14Regular, { marginTop: '6px', opacity: '0.8' })}>
                  Enable to share links with the public
                </p>
              </div>
              <Toggle onClick={() => setShareLinkVisible((prev) => !prev)} />
            </div>
            <Collapse in={shareLinkVisible}>
              <div
                css={{
                  marginTop: '12px',
                  border: '1px solid',
                  borderColor: grey100.rgb,
                  borderRadius: '6px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: '12px',
                  whiteSpace: 'nowrap',
                }}
              >
                <CopyToClipboard text="peanut-butter-jelly-time-peanut-">
                  <button
                    css={css(p13Regular, {
                      display: 'flex',
                      alignItems: 'center',
                      backgroundColor: grey100.rgb,
                      padding: '6px 12px',
                      color: grey400.rgb,
                      borderRadius: '6px',
                    })}
                  >
                    <span
                      css={{
                        width: '18px',
                        height: '18px',
                        marginRight: '3px',
                        '> svg > path': { stroke: grey400.rgb },
                      }}
                    >
                      <Link />
                    </span>{' '}
                    Copy
                  </button>
                </CopyToClipboard>
                <p
                  css={css(p13Regular, {
                    width: '100%',
                    overflow: 'hidden',
                    color: grey300.rgb,
                  })}
                >
                  peanut-butter-jelly-time-peanut-
                </p>
              </div>
            </Collapse>
          </div>
        </div>
      </div>
    </div>
  );
};
