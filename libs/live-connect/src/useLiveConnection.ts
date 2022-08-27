import { useEffect } from 'react';
import { Result } from '@decipad/computer';
import { ColumnTypeCoercion, ImportElementSource } from '@decipad/editor-types';
import type { ExternalRefs } from '@decipad/editor-types';
import { useLiveConnectionResponse } from './useLiveConnectionResponse';
import { resultToInjectableExternalData } from './utils/resultToInjectableExternalData';

export interface LiveConnectionResult {
  error?: Error;
  result?: Result.Result;
}

export interface LiveConnectionProps {
  blockId: string;
  variableName?: string;
  url: string;
  externalData: ExternalRefs;
  options?: RequestInit;
  source?: ImportElementSource;
  useFirstRowAsHeader?: boolean;
  columnTypeCoercions: Array<ColumnTypeCoercion>;
  timeoutMs?: number;
}

export const useLiveConnection = ({
  blockId,
  variableName,
  url,
  options,
  source,
  externalData,
  useFirstRowAsHeader,
  columnTypeCoercions,
  timeoutMs,
}: LiveConnectionProps): LiveConnectionResult => {
  const { error, result } = useLiveConnectionResponse({
    url,
    options,
    source,
    useFirstRowAsHeader,
    columnTypeCoercions,
    timeoutMs,
  });

  useEffect(() => {
    if (
      result &&
      variableName &&
      result.value != null &&
      typeof result.value !== 'symbol'
    ) {
      const injectable = resultToInjectableExternalData(result);
      externalData.set(variableName, injectable);
    }
    return () => {
      if (variableName) {
        externalData.delete(variableName);
      }
    };
  }, [blockId, externalData, result, variableName]);

  return { error, result };
};
