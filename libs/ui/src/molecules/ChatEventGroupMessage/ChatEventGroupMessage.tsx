/* eslint decipad/css-prop-named-variable: 0 */

import { css, keyframes } from '@emotion/react';
import { cssVar, p13Medium, p13Regular } from '../../primitives';
import { MessageStatus, SingleEvent } from '@decipad/react-contexts';
import { Caret, Sparkles } from '../../icons';
import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';

const wrapperStyles = css({
  display: 'flex',
  flexDirection: 'column',
  marginLeft: 32,
  gap: '2px',
  padding: 4,
  borderRadius: 12,
  boxShadow: `inset 0px 0px 0px 1px ${cssVar('borderDefault')}`,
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
  zIndex: 1,
});

const titleStyles = css({
  display: 'flex',
  alignItems: 'center',
  gap: 8,
});

const titleIconStyles = css({
  width: 20,
  height: 20,
  flexShrink: 0,
  backgroundColor: cssVar('backgroundHeavy'),
  borderRadius: 4,

  svg: {
    width: 20,
    height: 20,

    path: {
      stroke: cssVar('textSubdued'),
    },
  },
});

const titleLabelStyles = css(p13Medium, {
  color: cssVar('textSubdued'),
  margin: 0,
  padding: 0,
});

const collapseButtonStyles = css(p13Medium, {
  display: 'flex',
  alignItems: 'center',
  gap: 4,
  height: 24,
  padding: '2px 8px 0px',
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
      fill: cssVar('textDisabled'),
    },
  },
});

const actionListStyles = css({
  display: 'flex',
  flexDirection: 'column',
  gap: 4,
  padding: '4px 0px',
  margin: 0,
  listStyle: 'none',
});

const eventWrapperStyles = css({
  display: 'flex',
  alignItems: 'center',
  height: 20,
});

const drawLine = keyframes`
  to {
    stroke-dasharray: 64, 0;
  }
`;

const iconStyles = css({
  width: 32,
  height: 32,
  flexShrink: 0,

  svg: {
    width: 32,
    height: 32,
    transform: 'translate(-2px, -12px)',

    path: {
      stroke: cssVar('textDisabled'),
      strokeDasharray: '0, 64',
      animation: `${drawLine} 900ms ease forwards`,
    },
  },
});

const contentStyles = css(p13Regular, {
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
      staggerChildren: 0.025,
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
  visible: { opacity: 1, y: 0 },
  hidden: { opacity: 0, y: -20, transition: { duration: 0.05 } },
};

type Props = {
  readonly label: string | null;
  readonly status: MessageStatus;
  readonly events: SingleEvent[];
};

export const ChatEventGroupMessage: React.FC<Props> = ({
  label,
  status,
  events,
}) => {
  const [collapsed, setCollapsed] = useState(false);

  return (
    <motion.div
      css={wrapperStyles}
      layout
      initial={{
        borderRadius: 12,
      }}
    >
      <motion.div css={headerStyles} layout>
        <div css={titleStyles}>
          <div css={titleIconStyles}>
            <Sparkles />
          </div>
          <p css={titleLabelStyles}>
            {label} {status}
          </p>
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
      <AnimatePresence>
        {!collapsed && (
          <motion.ul
            layout
            css={actionListStyles}
            initial="hidden"
            animate="visible"
            exit="hidden"
            variants={listMotionVariants}
          >
            {events.map((event) => (
              <motion.li
                css={eventWrapperStyles}
                key={event.id}
                variants={itemMotionVariants}
              >
                <div css={iconStyles}>
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="16"
                    height="16"
                    viewBox="0 0 16 16"
                    fill="none"
                  >
                    <path
                      d="M8 0V12C8 13.1046 8.89543 14 10 14H13"
                      strokeWidth="0.5"
                    />
                  </svg>
                </div>
                <p css={contentStyles}>{event.content}</p>
              </motion.li>
            ))}
          </motion.ul>
        )}
      </AnimatePresence>
    </motion.div>
  );
};
