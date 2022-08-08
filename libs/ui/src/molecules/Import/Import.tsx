import { FC } from 'react';
import { CodeError, Spinner } from '../../atoms';

interface ImportProps {
  url: string;
  fetching: boolean;
  error?: string;
}

export const Import: FC<ImportProps> = ({ fetching, error }) => {
  if (fetching) {
    return <Spinner />;
  }
  if (error) {
    return <CodeError message={error} url="/docs" />;
  }
  return <span>Import</span>;
};
