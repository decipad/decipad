import { Meta, Story } from '@storybook/react';
import { css } from '@emotion/react';
import { NotificationCenterPopUp } from './NotificationCenterPopUp';

import { Notification } from '../../molecules/NotificationsWrapper/NotificationsWrapper';

// eslint-disable-next-line camelcase
import notification_01 from './assets/img/notification_01.png';
// eslint-disable-next-line camelcase
import notification_02 from './assets/img/notification_02.png';

export interface Args {
  notifications: Notification[] | null | undefined;
}

const args: Args = {
  notifications: [
    {
      notificationInfo: {
        id: '1',
        title: 'Giulia left a comment on SLR Planning',
        author: 'Giulia',
        timestamp: new Date(2023, 2, 30),
        email: 'giulia@n1n.co',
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
        title: 'Help us improve!',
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
        email: 'anna@n1n.co',
        format: 'short',
        type: 'personal',
      },
      seen: false,
    },
    {
      notificationInfo: {
        id: '2',
        title: 'Nuno Job',
        author: 'Nuno Job',
        timestamp: new Date(2015, 11, 27),
        email: 'nuno@n1n.co',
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
        email: 'peyton@n1n.co',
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
        email: 'simao@n1n.co',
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
        email: 'kelly@n1n.co',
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
        email: 'sasha@n1n.co',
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
        email: 'giulia@n1n.co',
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
        email: 'anna@n1n.co',
        format: 'short',
        type: 'personal',
      },
      seen: false,
    },
  ],
};

export default {
  title: 'Organisms / UI / Notification Center ',
  component: NotificationCenterPopUp,
  args,
} as Meta<typeof args>;

export const Notifications: Story<typeof args> = (props) => (
  <div css={css({ width: 'fit-content' })}>
    <NotificationCenterPopUp {...props} />
  </div>
);

export const NotificationsEmpty: Story<typeof args> = (props) => (
  <div css={css({ width: 'fit-content' })}>
    <NotificationCenterPopUp {...props} />
  </div>
);
NotificationsEmpty.args = {
  notifications: [],
};
