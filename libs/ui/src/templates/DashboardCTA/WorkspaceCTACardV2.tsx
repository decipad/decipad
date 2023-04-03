import { css } from '@emotion/react';
import { cssVar, p13Medium, p14Medium } from '../../primitives';

const WorkspaceCTACard = () => {
  return (
    <span
      css={css({
        display: 'flex',
        width: '100%',
        border: '1px solid #E5E9F0',
        borderRadius: '16px',
        gap: '40px',
        height: '160px',
        flexDirection: 'column',
        padding: '16px',
        ':hover': {
          cursor: 'pointer',
          boxShadow: '0px 2px 16px -4px rgba(0, 0, 0, 0.06)',
        },
      })}
    >
      <span css={css({ width: '16px', height: '16px', color: 'purple' })}>
        {' '}
        a
      </span>
      <span
        css={css({
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'flex-start',
          gap: '8px',
        })}
      >
        <span css={css([p14Medium, { color: cssVar('strongTextColor') }])}>
          Start from scratch
        </span>
        <p css={css([p13Medium, { color: cssVar('weakTextColor') }])}>
          Create a new notebook with custom widgets, inputs, tables, and
          formulas
        </p>
      </span>
    </span>
  );
};

export const WorkspaceCTACardV2 = () => {
  return (
    <span
      style={{
        display: 'flex',
        justifyContent: 'space-between',
        gap: '16px',
        margin: '16px 0px',
      }}
    >
      <WorkspaceCTACard />
      <WorkspaceCTACard />
      <WorkspaceCTACard />
      <WorkspaceCTACard />
    </span>
  );
};
