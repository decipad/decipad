import { StarterChecklistType } from '@decipad/react-contexts';
import { css } from '@emotion/react';
import { nanoid } from 'nanoid';
import { FC, useState } from 'react';
import { Button } from '../../atoms';
import { Caret, CheckboxSelected, CheckboxUnselected } from '../../icons';
import {
  brand500,
  grey100,
  grey200,
  grey300,
  grey500,
  p12Bold,
  p14Medium,
  p14Regular,
  p16Bold,
} from '../../primitives';

const wrapperStyles = css({
  width: 400,
  height: 620,
  position: 'fixed',
  bottom: 0,
  left: 0,
  padding: 16,
  transition: 'all 0.75s',
});

const innerStyles = css({
  width: '100%',
  height: '100%',
  backgroundColor: grey100.rgb,
  borderRadius: 8,
  padding: 16,
  boxShadow: '0px 0px 13px 13px rgba(179,179,179,0.37)',
  display: 'flex',
  flexDirection: 'column',
  gap: 16,
  overflow: 'hidden',
});

const checklistDropdown = css(p16Bold, {
  backgroundColor: grey200.rgb,
  borderRadius: 8,
  paddingLeft: 8,
  paddingRight: 8,
  display: 'flex',
  maxHeight: 36,
  alignItems: 'center',
  cursor: 'pointer',
});

const checklistStyles = css({
  display: 'flex',
  flexDirection: 'column',
  gap: 8,
});

export interface StarterChecklistProps {
  readonly checklist: StarterChecklistType;
  readonly show: boolean;
}

export const StarterChecklist: FC<StarterChecklistProps> = ({
  checklist,
  show,
}) => {
  const [close, setClose] = useState(false);
  const [hide, setHide] = useState(false);

  if (close) <></>;

  return (
    <div
      css={[
        wrapperStyles,
        !show && { display: 'none' },
        hide && { height: 170 },
      ]}
    >
      <div css={innerStyles}>
        <div
          css={{
            display: 'flex',
            flexBasis: 0,
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <div css={checklistDropdown} onClick={() => setHide(!hide)}>
            <p>Starter Checklist</p>
            <div
              css={[
                { width: 16, height: 16, transition: 'all 0.75s' },
                hide && { transform: 'rotate(180deg)' },
              ]}
            >
              <Caret variant="up" color="normal" />
            </div>
          </div>
        </div>

        <div
          css={[
            {
              widht: '100%',
              height: 36,
              transition: 'opacity 0.5s ease-in',
              padding: 8,
              display: 'flex',
              flexDirection: 'column',
              gap: 16,
            },
            !hide && { visibility: 'hidden', opacity: 0, display: 'none' },
          ]}
        >
          <p>
            {Object.values(checklist.items).find((v) => !v.state)
              ? `Next up - ${
                  Object.values(checklist.items).find((v) => !v.state)?.text
                }`
              : 'All done'}
          </p>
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
              <span css={p12Bold}>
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
        </div>
        <div
          css={[
            hide && { visibility: 'hidden', opacity: 0, display: 'none' },
            {
              transition: 'opacity 1s',
              display: 'flex',
              flexDirection: 'column',
              gap: 16,
            },
          ]}
        >
          <img src="https://imgur.com/aMhKi9c.png" alt="Decipad" />
          <div css={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <p css={p16Bold}>Welcome to decipad</p>
            <p css={[p14Regular, { color: grey500.rgb }]}>
              Browse all contents of this notebook and interact with them.
            </p>
            <p css={p14Medium}>
              We've prepared a checklist for you to try right now:
            </p>
            <div css={checklistStyles}>
              {Object.values(checklist.items).map((v) => (
                <div
                  key={nanoid()}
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
          <div
            css={{
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'center',
              alignItems: 'center',
              gap: 4,
              padding: 16,
            }}
          >
            <div>
              <Button type="primaryBrand">Sign up to continue</Button>
            </div>
            <div>
              <Button type="text" onClick={() => setClose(true)}>
                Hide this forever
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
