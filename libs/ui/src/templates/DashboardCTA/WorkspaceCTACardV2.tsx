import { css } from '@emotion/react';
import { cssVar, p13Medium, p14Medium } from '../../primitives';
import { TableSlash, MouseSparkle } from '../../icons';

interface WorkspaceCTACardProps {
  icon: string;
}

const WorkspaceCTACard = ({ icon }: WorkspaceCTACardProps) => {
  return (
    <section
      css={css({
        display: 'flex',
        width: '100%',
        border: `1px solid ${cssVar('borderColor')}`,
        borderRadius: '16px',
        gap: '40px',
        flexDirection: 'column',
        padding: '16px',
        ':hover': {
          cursor: 'pointer',
          boxShadow: `0px 2px 16px ${cssVar('highlightColor')}`,
        },
      })}
    >
      <span css={css({ width: '32px', height: '32px', color: 'purple' })}>
        {icon === 'table' && <TableSlash />}
        {icon === 'sparkle' && <MouseSparkle />}
      </span>
      <span
        css={css({
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'flex-start',
          gap: '8px',
        })}
      >
        <h1 css={css([p14Medium, { color: cssVar('strongTextColor') }])}>
          Start from scratch
        </h1>
        <p css={css([p13Medium, { color: cssVar('weakTextColor') }])}>
          Create a new notebook with custom widgets, inputs, tables, and
          formulas
        </p>
      </span>
    </section>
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
      <WorkspaceCTACard icon="sparkle" />
      <WorkspaceCTACard icon="table" />
      <WorkspaceCTACard icon="table" />
      <WorkspaceCTACard icon="table" />
    </span>
  );
};
