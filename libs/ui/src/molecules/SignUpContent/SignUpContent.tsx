import { css } from '@emotion/react';
import { FC } from 'react';
import { cssVar, p12Regular, p13Regular, p13SemiBold } from '../../primitives';
import { ContentSeparator } from '../../atoms';

const signupContentWrapperStyles = css({
  width: '100%',
  display: 'flex',
  flexWrap: 'wrap',
  alignItems: 'center',
  justifyContent: 'center',
});

const signupTeaserWrapperStyles = css({
  width: '100%',
  textAlign: 'center',
  marginBottom: '1rem',
  marginTop: '0.5rem',
});

const teaserStyles = css(p13Regular, {
  color: cssVar('weakTextColor'),
});

const joinStyles = css(p13SemiBold, {
  marginTop: '0.25rem',
  color: cssVar('normalTextColor'),
});

const conditionLinksWrapperStyles = css(p12Regular, {
  marginTop: '10px',
  fontSize: '60%',
  color: cssVar('weakerTextColor'),
});

const linkStyles = css({
  textDecoration: 'underline',
});

export const SignUpContent: FC = () => {
  return (
    <div css={signupContentWrapperStyles}>
      <div css={signupTeaserWrapperStyles}>
        <p css={teaserStyles}>
          No account?{' '}
          <a
            css={joinStyles}
            href="https://rcagp49qi5w.typeform.com/to/i8uXYEtd"
          >
            Join our private beta waitlist
          </a>
        </p>
      </div>
      <ContentSeparator />
      <div css={conditionLinksWrapperStyles}>
        By logging in, you agree to our{' '}
        <a css={linkStyles} href="/docs/terms">
          Terms of Service
        </a>{' '}
        and{' '}
        <a css={linkStyles} href="/docs/privacy">
          Privacy Policy
        </a>
      </div>
    </div>
  );
};
