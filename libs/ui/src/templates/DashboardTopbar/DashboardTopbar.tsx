import { isFlagEnabled } from '@decipad/feature-flags';
import { noop } from '@decipad/utils';
import { css } from '@emotion/react';
import { useParams } from 'react-router-dom';
// eslint-disable-next-line camelcase
import notification_01 from './assets/img/notification_01.png';
// eslint-disable-next-line camelcase
import notification_02 from './assets/img/notification_02.png';
import { Button } from '../../atoms';
import { Plus } from '../../icons';
import { SearchBar } from '../../molecules';
import { NotificationCenterPopUp } from '../../organisms';
import { cssVar, smallScreenQuery } from '../../primitives';
import { dashboard, notebookList } from '../../styles';

import { Notification } from '../../molecules/NotificationsWrapper/NotificationsWrapper';

type DashboardTopbarProps = {
  readonly onCreateNotebook?: () => void;

  readonly onPointerEnter?: () => void;
};

export const DashboardTopbar = ({
  onCreateNotebook = noop,

  onPointerEnter,
}: DashboardTopbarProps): ReturnType<React.FC> => {
  const { '*': maybeWorkspaceFolder } = useParams();
  const displaySearchBoxBorder =
    isFlagEnabled('DASHBOARD_SEARCH') && maybeWorkspaceFolder === '';

  const notifications: Notification[] | null | undefined = [
    {
      notificationInfo: {
        id: '1',
        title: 'Giulia left a comment on SLR Planning',
        author: 'Giulia',
        timestamp: new Date(2023, 2, 30),
        email: 'test@decipad.com',
        format: 'short',
        type: 'personal',
      },
      seen: false,
    },
    {
      notificationInfo: {
        id: '0',
        title:
          'New in Decipad! dfsdf dsfsdf dfsdfdf dfsdf sdasd asds sda dasd sdasdasds fsdf df dfsd df',
        timestamp: new Date(2017, 4, 4),
        email: 'test@decipad.com',
        // eslint-disable-next-line camelcase
        image: notification_01,
        body: "A new release just dropped! We've made several improvements, including easier-to-use charts and support for more flexible currency notation, like $2M or $2 million.",
        url: 'https://app.decipad.com/docs/releases',
        format: 'post',
        type: 'global',
      },
      seen: true,
    },
    {
      notificationInfo: {
        id: '0',
        title: 'A new release just dropped!',
        timestamp: new Date(2023, 2, 30),
        email: 'test@decipad.com',
        // eslint-disable-next-line camelcase
        image: notification_01,
        body: "We've made several improvements, including easier-to-use charts and support for more flexible currency notation, like $2M or $2 million. A new release just dropped! We've made several improvements, including easier-to-use charts and support for more flexible currency notation, like $2M or $2 million.",
        format: 'post',
        url: 'https://app.decipad.com/docs/releases',
        type: 'global',
      },
      seen: false,
    },
    {
      notificationInfo: {
        id: '0',
        title: 'New in Decipad! dfsdf dsfsdf dfsdfdf dfsdf',
        timestamp: new Date(2014, 4, 4),
        email: 'test@decipad.com',
        // eslint-disable-next-line camelcase
        image: notification_02,
        body: "A new release just dropped! We've made several improvements, including easier-to-use charts and support for more flexible currency notation, like $2M or $2 million.",
        format: 'post',
        url: 'https://app.decipad.com/docs/releases',
        type: 'global',
      },
      seen: false,
    },
    {
      notificationInfo: {
        id: '0',
        title:
          'New in Decipad! dfsdf dsfsdf dfsdfdf dfsdf New in Decipad! dfsdf dsfsdf dfsdfdf dfsdf',
        timestamp: new Date(2014, 4, 4),
        email: 'test@decipad.com',
        // eslint-disable-next-line camelcase
        image: notification_02,
        body: "A new release just dropped! We've made several improvements, including easier-to-use charts and support for more flexible currency notation, like $2M or $2 million.",
        format: 'post',
        url: 'https://app.decipad.com/docs/releases',
        type: 'global',
      },
      seen: false,
    },
    {
      notificationInfo: {
        id: '0',
        title: 'Help us improve! Share your feedback about product with us',
        timestamp: new Date(2014, 4, 4),
        email: 'test@decipad.com',
        // eslint-disable-next-line camelcase
        body: "We're currently in beta and would love to hear your feedback. What do you think of our product so far? Any suggestions for improvements or new features you'd like to see? Let us know",
        format: 'generic',
        url: 'https://app.decipad.com/docs/releases',
        type: 'global',
        expandText: 'Take survey',
      },
      seen: false,
    },
    {
      notificationInfo: {
        id: '1',
        title:
          'Anna left shared the notebook Platform Plan for long notification names just like this one',
        author: 'Blake Doe',
        timestamp: new Date(2016, 5, 23),
        email: 'test@decipad.com',
        format: 'short',
        type: 'personal',
      },
      seen: false,
    },
    {
      notificationInfo: {
        id: '2',
        title: 'Chris Doe',
        author: 'Chris Doe',
        timestamp: new Date(2015, 11, 27),
        email: 'test@decipad.com',
        format: 'short',
        type: 'personal',
      },
      seen: true,
    },
    {
      notificationInfo: {
        id: '2',
        title: 'Peyton Swift',
        author: 'Peyton Swift',
        timestamp: new Date(2014, 9, 12),
        email: 'test@decipad.com',
        format: 'short',
        type: 'personal',
      },
      seen: false,
    },
    {
      notificationInfo: {
        id: '2',
        title: 'Simão Dias mentioned you on a Notebook',
        author: 'Simão Dias',
        timestamp: new Date(2013, 12, 4),
        email: 'test@decipad.com',
        format: 'short',
        type: 'personal',
      },
      seen: false,
    },
    {
      notificationInfo: {
        id: '2',
        title: 'Kelly',
        author: 'Kelly',
        timestamp: new Date(2012, 1, 4),
        email: 'test@decipad.com',
        format: 'short',
        type: 'personal',
      },
      seen: false,
    },
    {
      notificationInfo: {
        id: '2',
        title: 'Sasha',
        author: 'Sasha',
        timestamp: new Date(2006, 6, 14),
        email: 'test@decipad.com',
        format: 'short',
        type: 'personal',
      },
      seen: false,
    },
    {
      notificationInfo: {
        id: '2',
        title: 'Giulia',
        author: 'Giulia',
        timestamp: new Date(2010, 10, 15),
        email: 'test@decipad.com',
        format: 'short',
        type: 'personal',
      },
      seen: false,
    },
    {
      notificationInfo: {
        id: '2',
        title: 'Giulia',
        author: 'Giulia',
        timestamp: new Date(2009, 2, 14),
        email: 'test@decipad.com',
        format: 'short',
        type: 'personal',
      },
      seen: false,
    },
    {
      notificationInfo: {
        id: '2',
        title: 'Anna',
        author: 'Anna',
        timestamp: new Date(2008, 3, 24),
        email: 'test@decipad.com',
        format: 'short',
        type: 'personal',
      },
      seen: false,
    },
  ];

  return (
    <div
      css={css({
        [smallScreenQuery]: {
          backgroundColor: cssVar('highlightColor'),
        },
      })}
    >
      <div
        css={[
          dashboardTopbarWrapperStyles,
          displaySearchBoxBorder && {
            borderBottom: `1px solid ${cssVar('borderColor')}`,
            [smallScreenQuery]: {
              borderBottom: 0,
            },
          },
        ]}
        onPointerEnter={onPointerEnter}
      >
        <div css={leftStyles}>
          <SearchBar />
        </div>
        <div css={rightStyles}>
          <NotificationCenterPopUp
            temporaryOffsetWorkspace
            notifications={notifications}
          />
          <Button type="primaryBrand" onClick={onCreateNotebook}>
            <div
              css={{
                display: 'inline-flex',
                gap: 8,
                flexDirection: 'row',
                flexWrap: 'nowrap',
                alignItems: 'center',
                alignContent: 'center',
                justifyContent: 'center',
                width: 'max-content',
              }}
            >
              <span css={{ height: '18px', width: '18px' }}>
                <Plus />
              </span>
              <span>New Notebook</span>
            </div>
          </Button>
        </div>
      </div>
    </div>
  );
};

const dashboardTopbarWrapperStyles = css({
  padding: `
    ${dashboard.topPadding}
    ${notebookList.horizontalPadding}
  `,

  display: 'flex',
  justifyContent: 'space-between',
  columnGap: '32px',
  rowGap: '32px',
  [smallScreenQuery]: {
    borderTop: `1px solid ${cssVar('borderColor')}`,
    borderTopLeftRadius: '20px',
    borderTopRightRadius: '20px',
    backgroundColor: cssVar('backgroundColor'),
  },
});
const leftStyles = css({
  display: 'grid',
  width: '100%',
  alignItems: 'baseline',
  [smallScreenQuery]: {
    padding: '16px 16.5px',
    borderRadius: '6px',
  },
});
const rightStyles = css({
  display: 'grid',
  gridAutoFlow: 'column',
  alignItems: 'center',
  columnGap: '10px',
  [smallScreenQuery]: {
    display: 'none',
  },
});
