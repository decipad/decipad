/* eslint decipad/css-prop-named-variable: 0 */
import { css } from '@emotion/react';
import { FC, useCallback, useEffect, useRef, useState } from 'react';
import { Button, InputField } from '../../atoms';
import {
  AuthContent,
  SignUpConditionsContent,
  SignUpContent,
} from '../../molecules';
import { cssVar } from '../../primitives';
import { gridTile } from '../../images';

const outerBorderStyles = css({
  border: `1px solid ${cssVar('borderColor')}`,
  boxShadow: `0px 2px 16px ${cssVar('highlightColor')}`,
  borderRadius: '32px',
});

const outerWrapperStyles = css({
  display: 'grid',
  justifyItems: 'center',
  alignContent: 'center',

  padding: '10px',

  background: `
    radial-gradient(rgba(0,0,0,0), ${cssVar('backgroundColor')} 70%),
    center repeat url(${gridTile})
  `,
});

const wrapperStyles = css({
  display: 'flex',
  flexDirection: 'column',
  width: '100%',
  maxWidth: '440px',

  gridGap: '16px',

  padding: '56px 64px',

  backgroundColor: cssVar('backgroundColor'),

  zIndex: 1,
});

const actionWrapperStyles = css({
  marginTop: '10px',
  display: 'grid',
  width: '100%',
});

const shadowStyles = css({
  position: 'absolute',
  top: '0',
  left: '0',
  bottom: '0',
  right: '0',

  margin: 'auto',

  height: '182px',
  width: '320px',

  background: cssVar('weakerTextColor'),
  filter: 'blur(80px)',
  transform: 'translateY(52px)',
});

const LoginForm = ({ onSubmit }: LoginPageProps) => {
  const formRef = useRef<HTMLFormElement>(null);
  const [formValid, setFormValid] = useState(false);
  const [email, setEmail] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const onChangeEmail = (newEmail: string) => {
    setEmail(newEmail);

    // ref must be set here
    // eslint-disable-next-line @typescript-eslint/no-non-null-assertion
    setFormValid(formRef.current!.checkValidity());
  };

  return (
    <>
      <form
        ref={formRef}
        css={{
          justifySelf: 'stretch',

          display: 'grid',
          gridGap: '16px',
        }}
        onSubmit={async (event) => {
          event.preventDefault();
          setIsSubmitting(true);
          try {
            await onSubmit(email);
          } finally {
            setIsSubmitting(false);
          }
        }}
      >
        <InputField
          autoFocus
          small
          placeholder="Enter your email"
          type="email"
          required
          value={email}
          onChange={onChangeEmail}
        />
        <Button submit type="primary" disabled={!formValid || isSubmitting}>
          {isSubmitting ? 'Please wait...' : 'Continue with email'}
        </Button>
      </form>
      <SignUpConditionsContent />
    </>
  );
};

export interface LoginPageProps {
  onSubmit: (email: string) => void | Promise<void>;
}

export const LoginPage = ({ onSubmit }: LoginPageProps): ReturnType<FC> => {
  const [usingEmail, setUsingEmail] = useState(false);

  const continueWithEmail = useCallback(() => setUsingEmail(true), []);

  useEffect(() => {
    setUsingEmail(true);
  }, []);

  return (
    <div css={outerWrapperStyles}>
      <div css={shadowStyles} />
      <div css={[wrapperStyles, outerBorderStyles]}>
        <AuthContent title="Welcome to Decipad" />
        {usingEmail ? (
          <LoginForm onSubmit={onSubmit} />
        ) : (
          <div css={actionWrapperStyles}>
            <Button onClick={continueWithEmail}>Continue with email</Button>
            <SignUpContent />
          </div>
        )}
      </div>
    </div>
  );
};
