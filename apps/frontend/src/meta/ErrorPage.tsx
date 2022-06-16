import { ErrorPage as ErrorPageUi } from '@decipad/ui';
import { useSession } from 'next-auth/react';
import { FC, ComponentProps, useMemo } from 'react';
import { useLocation } from 'react-router-dom';

const messagesFromError: Record<string, string[]> = {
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

export const ErrorPage: FC<
  Omit<ComponentProps<typeof ErrorPageUi>, 'authenticated'>
> = (props) => {
  const { search } = useLocation();
  const params = useMemo(() => new URLSearchParams(search), [search]);

  const messages =
    messagesFromError[params.get('error') as keyof typeof messagesFromError] ||
    defaultErrorMessage;

  const { data: session } = useSession();

  return (
    <ErrorPageUi {...props} authenticated={!!session} messages={messages} />
  );
};
