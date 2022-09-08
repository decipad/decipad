import { StarterChecklistType } from '@decipad/react-contexts';
import { css } from '@emotion/react';
import { nanoid } from 'nanoid';
import { FC, useEffect, useState } from 'react';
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
  transition: 'all 0.5s ease-in',
});

const checklistDropdown = css(p16Bold, {
  backgroundColor: grey200.rgb,
  borderRadius: 8,
  paddingLeft: 8,
  paddingRight: 8,
  display: 'flex',
  alignSelf: 'flex-start',
  maxHeight: 36,
  alignItems: 'center',
  cursor: 'pointer',
});

const checklistStyles = css({
  display: 'flex',
  flexDirection: 'column',
  gap: 8,
});

const buttonStyles = css({
  display: 'flex',
  flexDirection: 'column',
  justifyContent: 'center',
  alignItems: 'center',
  gap: 4,
  padding: 16,
});

const iconStyles = css({
  width: 16,
  height: 16,
});

const progressWrapperStyles = css({
  minWidth: '10%',
  height: 25,
  borderRadius: 16,
  backgroundColor: brand500.rgb,
  display: 'flex',
  justifyContent: 'end',
  alignItems: 'center',
  padding: '2px 6px 2px 0px',
  marginTop: 8,
  transition: 'width 0.5s',
});

export interface StarterChecklistProps {
  readonly checklist: StarterChecklistType;
  readonly show: boolean;
  readonly completed: boolean;
  readonly setShow: () => void;
}

const COLLAPSED_HEIGHT = '170px';

export const StarterChecklist: FC<StarterChecklistProps> = ({
  checklist,
  show,
  setShow,
  completed,
}) => {
  const [hide, setHide] = useState(completed);

  useEffect(() => {
    setHide(completed);
  }, [completed]);

  const GetPercentage = () => {
    return (
      (Object.values(checklist.items).filter((v) => v.state).length /
        Object.values(checklist.items).length) *
      100
    );
  };

  if (!show) return <></>;

  return (
    <div css={[wrapperStyles, hide && { height: COLLAPSED_HEIGHT }]}>
      <div css={innerStyles}>
        <div css={checklistDropdown} onClick={() => setHide(!hide)}>
          <p>Starter Checklist</p>
          <div
            css={[
              iconStyles,
              { transition: 'all 0.75s' },
              hide && { transform: 'rotate(180deg)' },
            ]}
          >
            <Caret variant="up" color="normal" />
          </div>
        </div>

        <div
          css={!hide && { visibility: 'hidden', opacity: 0, display: 'none' }}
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
              backgroundColor: grey300.rgb,
              borderRadius: 16,
            }}
          >
            <div
              css={[
                {
                  width: `${GetPercentage()}%`,
                },
                progressWrapperStyles,
              ]}
            >
              <span css={p12Bold}>{Math.floor(GetPercentage())}%</span>
            </div>
          </div>
        </div>
        <div
          css={[
            hide && { visibility: 'hidden', opacity: 0, display: 'none' },
            checklistStyles,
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
                    gap: 4,
                  }}
                >
                  <div css={iconStyles}>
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
          <div css={buttonStyles}>
            <div>
              <Button type="primaryBrand">Sign up to continue</Button>
            </div>
            <div>
              <Button type="text" onClick={() => setShow()}>
                Hide this forever
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
