import { FC, useRef, useState } from 'react';
import { signIn } from 'next-auth/react';
import { css } from '@emotion/react';
import {
  Button,
  InputField,
  SignUpConditionsContent,
  SignUpContent,
  cssVar,
  p24Medium,
  setCssVar,
} from '@decipad/ui';
import { loadWorkspaces } from '../../App';
import { DecipadLogoBlack, GoogleLogo } from 'libs/ui/src/icons';
import gridBackground from './grid-lg.png';

type Status =
  | {
      kind: 'initial';
    }
  | {
      kind: 'success';
      email: string;
    }
  | {
      kind: 'error';
      error: string;
    };

const errorMessage = (error: string) => {
  if (error.startsWith('Error:')) {
    return error.substring('Error:'.length);
  }
  return error;
};

export const Login: FC = () => {
  const [status, setStatus] = useState<Status>({ kind: 'initial' });

  const formRef = useRef<HTMLFormElement>(null);
  const [formValid, setFormValid] = useState(false);
  const [email, setEmail] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const onSubmit = async (email: string) => {
    try {
      const resp = await signIn('email', { email, redirect: false });
      if (!resp) {
        setStatus({ kind: 'error', error: 'No response' });
      } else if (resp.ok) {
        setStatus({ kind: 'success', email });
        // User will likely click the link in the email now, so let's get workspaces cached already for faster load
        loadWorkspaces();
      } else {
        setStatus({
          kind: 'error',
          error: resp.error ? errorMessage(resp.error.trim()) : 'Unknown error',
        });
      }
    } catch (error) {
      console.error('Failed to log in', error);
      setStatus({ kind: 'error', error: (error as Error).message });
    }
  };

  const onChangeEmail = (newEmail: string) => {
    setEmail(newEmail);

    // ref must be set here
    // eslint-disable-next-line @typescript-eslint/no-non-null-assertion
    setFormValid(formRef.current!.checkValidity());
  };

  return (
    <>
      <img src={gridBackground} css={grid__bg} />

      <div css={login__container}>
        <div>
          <div css={login__container__top}>
            <DecipadLogoBlack />
            <h2 css={login__container__title}>
              {status.kind === 'success'
                ? 'Check your email'
                : 'Welcome to Decipad!'}
            </h2>
          </div>

          <div css={[login__container__content, fade_up]} key={status.kind}>
            {status.kind === 'initial' && (
              <>
                <Button type="secondary" size="extraLarge">
                  <GoogleLogo /> Continue with Google
                </Button>

                <p>or</p>

                <form
                  ref={formRef}
                  css={{
                    display: 'flex',
                    flexDirection: 'column',
                    justifySelf: 'stretch',
                    gridGap: '10px',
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
                    placeholder="Your Email"
                    type="email"
                    required
                    value={email}
                    onChange={onChangeEmail}
                  />
                  <Button
                    type="primary"
                    size="extraLarge"
                    submit
                    disabled={!formValid || isSubmitting}
                  >
                    {isSubmitting ? 'Please wait...' : 'Continue with Email'}
                  </Button>
                </form>
                <div>
                  <SignUpConditionsContent />
                  <SignUpContent />
                </div>
              </>
            )}

            {status.kind === 'success' && (
              <>
                <div>
                  <p css={{ marginBottom: '5px' }}>
                    We sent a magic link to <strong>{status.email}</strong>
                  </p>
                  <p>Please check your inbox and click the link to sign in</p>
                </div>
                <Button
                  type="text"
                  onClick={() => setStatus({ kind: 'initial' })}
                >
                  Sign in with a different email
                </Button>
              </>
            )}

            {status.kind === 'error' && (
              <>
                <p>{status.error}</p>
                <Button
                  type="secondary"
                  onClick={() => setStatus({ kind: 'initial' })}
                >
                  Try again
                </Button>
              </>
            )}
          </div>
        </div>
      </div>
    </>
  );
};

const login__container = css({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  textAlign: 'center',
  zIndex: 1,
});

const login__container__top = css({
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  gap: '10px',
  marginBottom: '20px',
});

const login__container__content = css({
  display: 'flex',
  flexDirection: 'column',
  gap: '20px',
  height: '300px',
});
const grid__bg = css({
  position: 'absolute',
  width: '100%',
  marginTop: '200px',
});

const login__container__title = css(
  p24Medium,
  setCssVar('currentTextColor', cssVar('strongTextColor'))
);

const fade_up = css({
  animation: 'fade-up 0.3s ease',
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
