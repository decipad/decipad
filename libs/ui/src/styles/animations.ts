import { css } from '@emotion/react';

export const fadeUp = css({
  animation: 'fade-up 0.3s ease both',
  '@keyframes fade-up': {
    '0%': {
      opacity: '0',
      transform: 'translateY(20px)',
    },
    '100%': {
      opacity: '1',
      transform: 'translateY(0)',
    },
  },
});

export const fadeUp3 = css({
  animation: 'fade-up 0.5s 0.3s ease both',
  '@keyframes fade-up': {
    '0%': {
      opacity: '0',
      transform: 'translateY(20px)',
    },
    '100%': {
      opacity: '1',
      transform: 'translateY(0)',
    },
  },
});

export const fadeUp6 = css({
  animation: 'fade-up 0.7s 0.6s ease both',
  '@keyframes fade-up': {
    '0%': {
      opacity: '0',
      transform: 'translateY(20px)',
    },
    '100%': {
      opacity: '1',
      transform: 'translateY(0)',
    },
  },
});

export const text_shimmer = css({
  color: 'transparent',
  backgroundImage: 'linear-gradient(110deg,#111,45%,#e2e8f0,55%,#111)',
  animation: 'text-shimmer 2.5s ease-out infinite alternate',
  backgroundSize: '250% 100%',
  backgroundClip: 'text',
  '@keyframes text-shimmer': {
    '0%': {
      backgroundPosition: '0 0',
    },
    '100%': {
      backgroundPosition: '-200% 0',
    },
  },
});
