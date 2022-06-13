import { css } from '@emotion/react';
import { FC, useMemo } from 'react';
import { useLocation } from 'react-router-dom';
import { atoms } from '@decipad/ui';

const messageWrapperStyles = css({
  textAlign: 'center',
  lineHeight: '2rem',
  margin: 'auto',
});

const logoStyles = css({
  margin: '0 auto',
  padding: '1rem',
});

const messages: Record<string, string[]> = {
  Verification: [
    "We're sorry, but we couldn't verify your identity.",
    'Perhaps you were using a validation e-mail that has already been used?',
  ],
};

const defaultErrorMessage = [
  "Sorry, some error happened, we're not sure why.",
  'Please contact support.',
  'Sorry again!',
];

export function AuthErrorRoute(): ReturnType<FC> {
  const { search } = useLocation();
  const params = useMemo(() => new URLSearchParams(search), [search]);

  const message =
    messages[params.get('error') as keyof typeof messages] ||
    defaultErrorMessage;

  return (
    <div css={messageWrapperStyles}>
      <img css={logoStyles} src="/img/deci-logo-brand.png" alt="Decipad" />
      {message.map((m) => (
        <p>{m}</p>
      ))}
      <p>
        <atoms.Link href="/">Click here to try again</atoms.Link>
      </p>
    </div>
  );
}
