/* eslint decipad/css-prop-named-variable: 0 */

import { css } from '@emotion/react';
import { cssVar, p12Bold, p13Medium, p13Regular } from '../../primitives';
import { MessageStatus, SingleEvent } from '@decipad/react-contexts';
import { Caret, Sparkles } from '../../icons';
import { useLayoutEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';

const wrapperStyles = css({
  position: 'relative',
  display: 'flex',
  flexDirection: 'column',
  margin: '8px 0px',
  marginLeft: 32,
  gap: '2px',
  padding: 4,
});

// Used to control border skew on transition
const wrapperBorderStyles = css({
  position: 'absolute',
  top: 0,
  left: 0,
  right: 0,
  bottom: 0,
  zIndex: 0,
});

const headerStyles = css({
  position: 'relative',
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'center',
  borderRadius: 8,
  backgroundColor: cssVar('backgroundMain'),
  padding: 4,
  gap: 4,
  zIndex: 2,
});

const titleStyles = css({
  display: 'flex',
  alignItems: 'center',
  gap: 8,
});

const defaultIconStyles = css({
  width: 20,
  height: 20,
  flexShrink: 0,
  backgroundColor: cssVar('backgroundHeavy'),
  borderRadius: 4,
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',

  svg: {
    width: 16,
    height: 16,

    path: {
      stroke: cssVar('textSubdued'),
      fill: cssVar('textSubdued'),
    },
  },
});

const loadingIconStyles = css({
  width: 20,
  height: 20,
  flexShrink: 0,
  backgroundColor: cssVar('backgroundHeavy'),
  borderRadius: 4,
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',

  svg: {
    width: 16,
    height: 16,
  },
});

const titleLabelStyles = css(p13Medium, {
  color: cssVar('textSubdued'),
  margin: 0,
  padding: 0,
});

const collapseButtonStyles = css(p12Bold, {
  display: 'flex',
  alignItems: 'center',
  gap: 4,
  height: 20,
  padding: '2px 2px 0px 6px',
  borderRadius: 6,
  color: cssVar('textSubdued'),
  cursor: 'pointer',

  '&:hover': {
    backgroundColor: cssVar('backgroundDefault'),
    color: cssVar('textHeavy'),
  },

  '&:active': {
    backgroundColor: cssVar('backgroundDefault'),
    color: cssVar('textHeavy'),
  },
});

const collapseButtonIconStyles = css({
  width: 16,
  height: 16,
  flexShrink: 0,
  marginBottom: 2,

  svg: {
    width: 16,
    height: 16,

    path: {
      fill: cssVar('textSubdued'),
    },
  },
});

const eventListStyles = css({
  display: 'flex',
  flexDirection: 'column',
  gap: 4,
  padding: '4px 0px',
  margin: 0,
  listStyle: 'none',
  zIndex: 1,
});

const eventItemStyles = css({
  display: 'flex',
  alignItems: 'center',
  height: 20,
});

const eventIconStyles = css({
  width: 32,
  height: 32,
  flexShrink: 0,

  svg: {
    width: 32,
    height: 32,
    transform: 'translate(-2px, -12px)',

    path: {
      stroke: cssVar('textDisabled'),
    },
  },
});

const eventContentStyles = css(p13Regular, {
  lineHeight: '20px',
  color: cssVar('textSubdued'),
  margin: '0px -4px',
  padding: '1px 4px',
  borderRadius: 4,

  '&:hover': {
    backgroundColor: cssVar('backgroundHeavy'),
    color: cssVar('textDefault'),
    cursor: 'pointer',
  },
});

const listMotionVariants = {
  visible: {
    opacity: 1,
    transition: {
      when: 'beforeChildren',
      staggerChildren: 0.0125,
    },
  },
  hidden: {
    opacity: 0,
    transition: {
      duration: 0.05,
    },
  },
};

const itemMotionVariants = {
  visible: {
    opacity: 1,
    transition: {
      when: 'beforeChildren',
    },
  },
  hidden: { opacity: 0, transition: { duration: 0.05 } },
};

const nestIconMotionVariants = {
  visible: {
    strokeDasharray: '64, 0',
    transition: { duration: 2 },
  },
  hidden: { strokeDasharray: '0, 64', transition: { duration: 0.05 } },
};

type Props = {
  readonly status: MessageStatus;
  readonly events: SingleEvent[];
};

const Spinner: React.FC = () => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="16"
    height="16"
    viewBox="0 0 16 16"
    fill="none"
  >
    <path
      d="M10.217 2.41402C10.9521 2.69763 11.6242 3.12326 12.1948 3.6666C12.7654 4.20994 13.2235 4.86036 13.5427 5.58071C13.862 6.30106 14.0362 7.07724 14.0555 7.86494C14.0748 8.65263 13.9388 9.43642 13.6552 10.1715C13.3715 10.9067 12.9459 11.5787 12.4026 12.1493C11.8592 12.72 11.2088 13.178 10.4885 13.4972C9.76811 13.8165 8.99193 13.9908 8.20424 14.0101C7.41654 14.0293 6.63276 13.8933 5.89764 13.6097C5.16252 13.3261 4.49046 12.9005 3.91984 12.3571C3.34921 11.8138 2.89119 11.1634 2.57193 10.443C2.25267 9.72265 2.07841 8.94646 2.05912 8.15877C2.03983 7.37107 2.17587 6.58729 2.45949 5.85217C2.7431 5.11706 3.16873 4.445 3.71207 3.87437C4.25541 3.30374 4.90583 2.84572 5.62618 2.52646C6.34653 2.2072 7.12271 2.03295 7.91041 2.01365C8.6981 1.99436 9.48189 2.1304 10.217 2.41402L10.217 2.41402Z"
      stroke={cssVar('textDisabled')}
      fill="none"
      stroke-width="2"
    />
    <motion.path
      d="M10.217 2.41402C10.9521 2.69763 11.6242 3.12326 12.1948 3.6666C12.7654 4.20994 13.2235 4.86036 13.5427 5.58071C13.862 6.30106 14.0362 7.07724 14.0555 7.86494C14.0748 8.65263 13.9388 9.43642 13.6552 10.1715C13.3715 10.9067 12.9459 11.5787 12.4026 12.1493C11.8592 12.72 11.2088 13.178 10.4885 13.4972C9.76811 13.8165 8.99193 13.9908 8.20424 14.0101C7.41654 14.0293 6.63276 13.8933 5.89764 13.6097C5.16252 13.3261 4.49046 12.9005 3.91984 12.3571C3.34921 11.8138 2.89119 11.1634 2.57193 10.443C2.25267 9.72265 2.07841 8.94646 2.05912 8.15877C2.03983 7.37107 2.17587 6.58729 2.45949 5.85217C2.7431 5.11706 3.16873 4.445 3.71207 3.87437C4.25541 3.30374 4.90583 2.84572 5.62618 2.52646C6.34653 2.2072 7.12271 2.03295 7.91041 2.01365C8.6981 1.99436 9.48189 2.1304 10.217 2.41402L10.217 2.41402Z"
      stroke={cssVar('textHeavy')}
      stroke-width="2"
      fill="none"
      style={{
        // transformOrigin: '50% 50%',
        strokeDasharray: '16, 64',
      }}
      animate={{ rotate: 360, transition: { duration: 1, repeat: Infinity } }}
    />
  </svg>
);

const getEventTitle = (status: MessageStatus) => {
  switch (status) {
    case 'success':
      return 'Finished processing';
    case 'pending':
      return 'Working on it...';
    case 'error':
      return 'Something went wrong';
    default:
      return 'New event group';
  }
};

export const ChatEventGroupMessage: React.FC<Props> = ({ status, events }) => {
  const [collapsed, setCollapsed] = useState(false);

  useLayoutEffect(() => {
    setTimeout(() => {
      setCollapsed(status === 'error' || status === 'success');
    }, 1000);
  }, [status]);

  return (
    <motion.div css={wrapperStyles} layout>
      <motion.div
        css={wrapperBorderStyles}
        layout
        style={{
          borderRadius: 12,
          boxShadow: `inset 0px 0px 0px 1px ${cssVar('borderDefault')}`,
        }}
      />
      <motion.div css={headerStyles} layout>
        <div css={titleStyles}>
          {status === 'pending' && (
            <div css={loadingIconStyles}>
              <Spinner />
            </div>
          )}
          {status === 'error' && (
            <div css={defaultIconStyles}>
              <Sparkles />
            </div>
          )}
          {status === 'success' && (
            <div css={defaultIconStyles}>
              <Sparkles />
            </div>
          )}
          <p css={titleLabelStyles}>{getEventTitle(status)}</p>
        </div>
        <button
          css={collapseButtonStyles}
          onClick={() => setCollapsed(!collapsed)}
        >
          <span>{collapsed ? 'Open' : 'Collapse'}</span>
          <span css={collapseButtonIconStyles}>
            <Caret variant={collapsed ? 'down' : 'up'} />
          </span>
        </button>
      </motion.div>
      {events.length > 0 && (
        <AnimatePresence initial={false}>
          {!collapsed && (
            <motion.ul
              layout="position"
              css={eventListStyles}
              initial="hidden"
              animate="visible"
              exit="hidden"
              variants={listMotionVariants}
            >
              {events.map((event) => (
                <motion.li
                  css={eventItemStyles}
                  key={event.id}
                  variants={itemMotionVariants}
                >
                  <div css={eventIconStyles}>
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      width="16"
                      height="16"
                      viewBox="0 0 16 16"
                      fill="none"
                    >
                      <motion.path
                        d="M8 0V12C8 13.1046 8.89543 14 10 14H13"
                        strokeWidth="0.5"
                        variants={nestIconMotionVariants}
                      />
                    </svg>
                  </div>
                  <p css={eventContentStyles}>{event.content}</p>
                </motion.li>
              ))}
            </motion.ul>
          )}
        </AnimatePresence>
      )}
    </motion.div>
  );
};
