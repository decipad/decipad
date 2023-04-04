import { css } from '@emotion/react';
import { FC, useCallback } from 'react';
import { docs } from '@decipad/routing';
import { useIntercom } from 'react-use-intercom';
import { cssVar, p8Medium, p13Medium, p14Medium } from '../../primitives';
import {
  CTAMouseSparkle,
  CTASparkles,
  CTACards,
  CTATable,
} from './WorkspaceCTACardV2Icons';

const workspaceCTAScreenQuery = `@media (max-width: 1000px)`;

const CTAStyles = css({
  display: 'flex',
  justifyContent: 'space-between',
  gap: '16px',
  margin: '16px 0px',
  [workspaceCTAScreenQuery]: {
    display: 'none',
  },
});

const sectionStyles = css({
  display: 'flex',
  width: '100%',
  border: `1px solid ${cssVar('strongerHighlightColor')}`,
  borderRadius: '16px',
  gap: '40px',
  flexDirection: 'column',
  padding: '16px',
});

const hoverSectionStyles = css({
  ':hover': {
    cursor: 'pointer',
    boxShadow: `0px 2px 16px ${cssVar('strongHighlightColor')}`,
    transform: 'scale(1.02)',
  },
});

const cardStyles = css({
  display: 'flex',
  width: '32px',
  height: '32px',
  borderRadius: '6px',
  alignContent: 'center',
  justifyContent: 'center',
});

const iconStyles = css({
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'flex-start',
  gap: '8px',
});

const soonStyles = css(p8Medium, {
  padding: '2px 4px',
  borderRadius: '3px',
  backgroundColor: cssVar('strongHighlightColor'),
  height: '14px',
  marginLeft: '5px',
});

const WorkspaceCTAStart: FC<WorkspaceCTACardProps> = ({
  onCreateNewNotebook,
}) => {
  return (
    <section
      css={[sectionStyles, hoverSectionStyles]}
      onClick={onCreateNewNotebook}
    >
      <span css={cardStyles}>
        <CTAMouseSparkle />
      </span>
      <span css={iconStyles}>
        <h1 css={css([p14Medium, { color: cssVar('strongTextColor') }])}>
          Start from scratch
        </h1>
        <p css={css([p13Medium, { color: cssVar('weakTextColor') }])}>
          Create a new notebook with custom widgets, tables, and formulas
        </p>
      </span>
    </section>
  );
};

const WorkspaceCTAMigrate = () => {
  return (
    <section css={[sectionStyles, { userSelect: 'none' }]}>
      <span css={cardStyles}>
        <CTATable />
      </span>
      <span css={iconStyles}>
        <h1 css={css([p14Medium, { color: cssVar('strongTextColor') }])}>
          Import your data
          <span css={soonStyles}>SOON</span>
        </h1>
        <p css={css([p13Medium, { color: cssVar('weakTextColor') }])}>
          Connect or import your exiting data and sheets
        </p>
      </span>
    </section>
  );
};

const WorkspaceCTATemplate = () => {
  const followLink = useCallback(() => {
    window.open(docs({}).page({ name: 'templates' }).$, '_blank');
  }, []);
  return (
    <section css={[sectionStyles, hoverSectionStyles]} onClick={followLink}>
      <span css={cardStyles}>
        <CTACards />
      </span>
      <span css={iconStyles}>
        <h1 css={css([p14Medium, { color: cssVar('strongTextColor') }])}>
          Start with a template
        </h1>
        <p css={css([p13Medium, { color: cssVar('weakTextColor') }])}>
          Select a template to get started and customize it for your needs
        </p>
      </span>
    </section>
  );
};

const WorkspaceCTASupport = () => {
  const { show } = useIntercom();
  return (
    <section css={[sectionStyles, hoverSectionStyles]} onClick={show}>
      <span css={cardStyles}>
        <CTASparkles />
      </span>
      <span css={iconStyles}>
        <h1 css={css([p14Medium, { color: cssVar('strongTextColor') }])}>
          Ask the Team
        </h1>
        <p css={css([p13Medium, { color: cssVar('weakTextColor') }])}>
          Want to model something specific together? Get in touch
        </p>
      </span>
    </section>
  );
};

interface WorkspaceCTACardProps {
  readonly onCreateNewNotebook: () => void;
}

export const WorkspaceCTACardV2: FC<WorkspaceCTACardProps> = ({
  onCreateNewNotebook,
}) => {
  return (
    <span css={CTAStyles}>
      <WorkspaceCTAStart onCreateNewNotebook={onCreateNewNotebook} />
      <WorkspaceCTATemplate />
      <WorkspaceCTAMigrate />
      <WorkspaceCTASupport />
    </span>
  );
};
