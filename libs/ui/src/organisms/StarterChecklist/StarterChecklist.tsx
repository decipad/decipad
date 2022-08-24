import { useChecklist } from '@decipad/react-contexts';
import { css } from '@emotion/react';
import { FC } from 'react';

const wrapperStyles = css({
  maxHeight: '40vh',
  height: '40vh',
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
  paddingLeft: 16,
  paddingRight: 16,
  paddingTop: 6,
  paddingBottom: 6,
  boxShadow: '0px 0px 13px 13px rgba(179,179,179,0.37)',
});

export interface StarterChecklistProps {}

export const StarterChecklist: FC<StarterChecklistProps> = () => {
  const checklist = useChecklist();

  return (
    <div css={wrapperStyles}>
      <div css={innerStyles}>
        <h1>Checklist</h1>
        {Object.values(checklist.items).map((v) => {
          return (
            <p style={v.state ? { textDecoration: 'line-through' } : {}}>
              {v.text}
            </p>
          );
        })}
      </div>
    </div>
  );
};
