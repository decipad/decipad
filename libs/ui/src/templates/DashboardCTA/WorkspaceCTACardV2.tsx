import { css } from '@emotion/react';
import { FC, useCallback, useContext } from 'react';
import { ClientEventsContext } from '@decipad/client-events';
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
  const clientEvent = useContext(ClientEventsContext);
  return (
    <section
      css={[sectionStyles, hoverSectionStyles]}
      onClick={() => {
        onCreateNewNotebook();
        clientEvent({
          type: 'action',
          action: 'workspace cta clicked',
          props: {
            card: `create a new notebook`,
          },
        });
      }}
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
  const clientEvent = useContext(ClientEventsContext);
  return (
    <section
      css={[sectionStyles, { userSelect: 'none' }]}
      onClick={() => {
        clientEvent({
          type: 'action',
          action: 'workspace cta clicked',
          props: {
            card: `click migrate data`,
          },
        });
      }}
    >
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
  const clientEvent = useContext(ClientEventsContext);
  return (
    <section
      css={[sectionStyles, hoverSectionStyles]}
      onClick={() => {
        followLink();
        clientEvent({
          type: 'action',
          action: 'workspace cta clicked',
          props: {
            card: `visit templates`,
          },
        });
      }}
    >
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
  const clientEvent = useContext(ClientEventsContext);
  return (
    <section
      css={[sectionStyles, hoverSectionStyles]}
      onClick={() => {
        show();
        clientEvent({
          type: 'action',
          action: 'workspace cta clicked',
          props: {
            card: `talk to the team`,
          },
        });
      }}
    >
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
