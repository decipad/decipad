import { FC, useEffect } from 'react';
import { InferError } from '@decipad/computer';
import { useComputer } from '@decipad/react-contexts';
import { getAnalytics } from '@decipad/client-events';
import { useSession } from 'next-auth/react';
import { AnyElement } from '@decipad/editor-types';
import { CodeError } from '../../atoms';
import { CodeResultProps } from '../../types';

type InlineCodeErrorProps = CodeResultProps<'type-error'> & {
  element?: AnyElement;
};

export const InlineCodeError: FC<InlineCodeErrorProps> = ({
  type,
  element,
}) => {
  const computer = useComputer();
  const { url } = new InferError(type.errorCause);
  const message = computer.formatError(type.errorCause);
  const analytics = getAnalytics();
  const userId = (useSession()?.data?.user as undefined | { id: string })?.id;

  useEffect(() => {
    analytics?.track('user code error', {
      errorType: type.errorCause.errType,
      elementType: element?.type,
      message,
      url,
      userId,
    });
  }, [analytics, message, userId, url, type.errorCause.errType, element?.type]);

  return <CodeError message={message} url={url} />;
};
