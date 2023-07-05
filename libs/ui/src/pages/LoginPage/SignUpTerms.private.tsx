import { css } from '@emotion/react';
import { FC } from 'react';
import { cssVar, p13Regular } from '../../primitives';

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
  marginTop: '1rem',
});

const teaserStyles = css(p13Regular, {
  color: cssVar('weakTextColor'),
});

const joinStyles = css(teaserStyles, {
  textDecoration: 'underline',
});

export const SignUpTerms: FC = () => {
  return (
    <div css={signupContentWrapperStyles}>
      <div css={signupTeaserWrapperStyles}>
        <p css={teaserStyles}>
          By logging in, you agree to our{' '}
          <a css={joinStyles} href="https://app.decipad.com/docs/terms">
            Terms of Service
          </a>
          {' & '}
          <a css={joinStyles} href="https://app.decipad.com/docs/privacy">
            Privacy Policy
          </a>
        </p>
      </div>
    </div>
  );
};
