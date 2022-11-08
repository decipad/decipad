import { css } from '@emotion/react';
import { FC, useCallback, useRef, useState } from 'react';
import { InputField, Button } from '../../atoms';
import { AuthContent, SignUpContent } from '../../molecules';
import { cssVar } from '../../primitives';

const outerBorderStyles = css({
  border: `1px solid ${cssVar('strongHighlightColor')}`,
  boxShadow: `0px 2px 16px ${cssVar('highlightColor')}`,
  borderRadius: '8px',
});

const outerWrapperStyles = css({
  display: 'grid',
  justifyContent: 'center',
  justifyItems: 'center',
  alignContent: 'center',
});

const wrapperStyles = css({
  display: 'grid',
  width: '374px',
  gridTemplateColumns: 'min(374px, 100%)',

  justifyContent: 'center',
  justifyItems: 'center',
  alignContent: 'center',
  gridGap: '12px',

  padding: '24px 12px',
});

const actionWrapperStyles = css({
  marginTop: '10px',
  display: 'grid',
  width: '100%',
});

export interface LoginPageProps {
  onSubmit: (email: string) => void | Promise<void>;
}

export const LoginPage = ({ onSubmit }: LoginPageProps): ReturnType<FC> => {
  const [usingEmail, setUsingEmail] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);
  const [formValid, setFormValid] = useState(false);
  const [email, setEmail] = useState('');

  const [isSubmitting, setIsSubmitting] = useState(false);

  const continueWithEmail = useCallback(() => setUsingEmail(true), []);

  const onChangeEmail = (newEmail: string) => {
    setEmail(newEmail);

    // ref must be set here
    // eslint-disable-next-line @typescript-eslint/no-non-null-assertion
    setFormValid(formRef.current!.checkValidity());
  };

  return (
    <div css={outerWrapperStyles}>
      <div css={[wrapperStyles, outerBorderStyles]}>
        <AuthContent
          title="Log in to Decipad"
          description="A new way to make sense of numbers"
        />
        {usingEmail ? (
          <form
            ref={formRef}
            css={{
              justifySelf: 'stretch',

              display: 'grid',
              gridGap: '12px',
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
              type="primaryBrand"
              size="extraLarge"
              disabled={!formValid || isSubmitting}
            >
              Continue
            </Button>
          </form>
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
