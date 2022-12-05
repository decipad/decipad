import { assign } from 'lodash';
import { ImportElementSource } from '@decipad/editor-types';

const needsExternalTokenErrorCode = 'needs-external-token' as const;

type NeedsExternalTokenError = Error & {
  provider: ImportElementSource;
  code: typeof needsExternalTokenErrorCode;
};

export const needsExternalTokenError = (
  provider: ImportElementSource
): NeedsExternalTokenError => {
  return assign(new Error('Needs external token'), {
    provider,
    code: needsExternalTokenErrorCode,
  });
};

export const isNeedsExternalTokenError = (
  e: Error
): e is NeedsExternalTokenError => {
  return (e as NeedsExternalTokenError).code === needsExternalTokenErrorCode;
};
