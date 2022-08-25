import { useChecklist } from '@decipad/react-contexts';
import { css } from '@emotion/react';
import { FC, useState } from 'react';
import { CheckboxSelected, CheckboxUnselected } from '../../icons';
import {
  brand500,
  grey200,
  grey300,
  p14Medium,
  p14Regular,
  p16Bold,
} from '../../primitives';

const wrapperStyles = css({
  width: 400,
  height: 600,
  position: 'fixed',
  bottom: 0,
  left: 0,
  padding: 16,
  transition: 'all 1s',
});

const innerStyles = css({
  width: '100%',
  height: '100%',
  backgroundColor: '#fafafa',
  borderRadius: 8,
  padding: 16,
  boxShadow: '0px 0px 13px 13px rgba(179,179,179,0.37)',
  display: 'flex',
  flexDirection: 'column',
  gap: 8,
  overflow: 'hidden',
});

const checklistDropdown = css(p16Bold, {
  width: 'auto',
  backgroundColor: grey200.rgb,
  borderRadius: 8,
  paddingLeft: 8,
  paddingRight: 8,
});

const checklistStyles = css({
  padding: 8,
  display: 'flex',
  flexDirection: 'column',
  gap: 4,
});

export interface StarterChecklistProps {
  readonly show: boolean;
}

export const StarterChecklist: FC<StarterChecklistProps> = ({ show }) => {
  const [hide, setHide] = useState(false);

  const checklist = useChecklist();

  return (
    <div
      css={[
        wrapperStyles,
        !show && { display: 'none' },
        hide && { height: 200 },
      ]}
    >
      <div css={innerStyles}>
        <div>
          <div css={checklistDropdown} onClick={() => setHide(!hide)}>
            Starter Checklist
          </div>
        </div>

        <div
          css={[
            {
              widht: '100%',
              height: 36,
              transition: 'opacity 1s',
              padding: 8,
            },
            !hide && { visibility: 'hidden', opacity: 0, display: 'none' },
          ]}
        >
          <div
            css={{
              width: '100%',
              height: '100%',
              borderRadius: 16,
              backgroundColor: grey300.rgb,
            }}
          >
            <div
              css={{
                width: `${
                  (Object.values(checklist.items).filter((v) => v.state)
                    .length /
                    Object.values(checklist.items).length) *
                  100
                }%`,
                minWidth: '10%',
                height: '100%',
                borderRadius: 16,
                backgroundColor: brand500.rgb,
                display: 'flex',
                justifyContent: 'end',
                alignItems: 'center',
                padding: '2px 6px 2px 0px',
                transition: 'width 0.5s',
              }}
            >
              <span css={p14Medium}>
                {Math.floor(
                  (Object.values(checklist.items).filter((v) => v.state)
                    .length /
                    Object.values(checklist.items).length) *
                    100
                )}
                %
              </span>
            </div>
          </div>
          <p>
            {Object.values(checklist.items).find((v) => !v.state)
              ? `Next up - ${
                  Object.values(checklist.items).find((v) => !v.state)?.text
                }`
              : 'All done'}
          </p>
        </div>

        <div
          css={[
            hide && { visibility: 'hidden', opacity: 0, display: 'none' },
            { transition: 'opacity 1s' },
          ]}
        >
          <img src="https://imgur.com/aMhKi9c.png" alt="Decipad" />
          <div>
            <p css={p16Bold}>Welcome to decipad</p>
            <p css={[p14Regular]}>
              Browse all contents of this notebook and interact with them.
            </p>
            <p css={p14Medium}>
              We've prepared a checklist for you to try right now:
            </p>
            <div css={checklistStyles}>
              {Object.values(checklist.items).map((v) => (
                <div
                  css={{
                    display: 'flex',
                    flexBasis: 0,
                    maxHeight: 16,
                  }}
                >
                  <div css={{ width: 16, height: 16, marginRight: 8 }}>
                    {v.state ? <CheckboxSelected /> : <CheckboxUnselected />}
                  </div>
                  <p
                    css={
                      v.state && {
                        textDecoration: 'line-through',
                      }
                    }
                  >
                    {v.text}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
