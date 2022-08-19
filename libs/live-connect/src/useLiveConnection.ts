import { useEffect } from 'react';
import {
  Result,
  InjectableExternalData,
  deserializeType,
} from '@decipad/computer';
import { ColumnTypeCoercion, ImportElementSource } from '@decipad/editor-types';
import type { ExternalRefs } from '@decipad/editor-types';
import { useLiveConnectionResponse } from './useLiveConnectionResponse';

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
}

const resultToInjectableExternalData = (
  result: Result.Result
): InjectableExternalData => {
  return {
    type: deserializeType(result.type),
    value: Result.resultToValue(result),
  };
};

export const useLiveConnection = ({
  blockId,
  variableName,
  url,
  options,
  source,
  externalData,
  useFirstRowAsHeader,
  columnTypeCoercions,
}: LiveConnectionProps): LiveConnectionResult => {
  const { error, result } = useLiveConnectionResponse({
    url,
    options,
    source,
    useFirstRowAsHeader,
    columnTypeCoercions,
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
