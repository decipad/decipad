import { useChecklist } from '@decipad/react-contexts';
import { css } from '@emotion/react';
import { FC } from 'react';
import { CheckboxSelected, CheckboxUnselected } from '../../icons';
import { grey200, p14Medium, p14Regular, p16Bold } from '../../primitives';

const wrapperStyles = css({
  width: 400,
  height: 600,
  position: 'fixed',
  bottom: 0,
  left: 0,
  padding: 16,
});

const innerStyles = css({
  width: '100%',
  height: '100%',
  backgroundColor: '#fafafa',
  borderRadius: 8,
  padding: 16,
  boxShadow: '0px 0px 13px 13px rgba(179,179,179,0.47)',
  display: 'flex',
  flexDirection: 'column',
  gap: 8,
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
  const checklist = useChecklist();

  return (
    <div css={[wrapperStyles, !show && { display: 'none' }]}>
      <div css={innerStyles}>
        <div>
          <div css={checklistDropdown}>Starter Checklist</div>
        </div>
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
            <div
              css={{
                display: 'flex',
                flexBasis: 0,
                maxHeight: 16,
              }}
            >
              <div css={{ width: 16, height: 16, marginRight: 8 }}>
                {checklist.interactions.exp ? (
                  <CheckboxSelected />
                ) : (
                  <CheckboxUnselected />
                )}
              </div>
              <p
                css={
                  checklist.interactions.exp && {
                    textDecoration: 'line-through',
                  }
                }
              >
                Interact with a widget
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
