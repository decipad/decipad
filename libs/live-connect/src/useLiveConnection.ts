import {
  Result,
  InjectableExternalData,
  deserializeType,
} from '@decipad/computer';
import { ImportElementSource } from '@decipad/editor-types';
import { useEditorExternalRefContext } from '@decipad/react-contexts';
import { useEffect } from 'react';
import { useLiveConnectionResponse } from './useLiveConnectionResponse';

export interface LiveConnectionResult {
  error?: Error;
  result?: Result.Result;
}

export interface LiveConnectionProps {
  blockId: string;
  variableName?: string;
  url: string;
  options?: RequestInit;
  source?: ImportElementSource;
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
}: LiveConnectionProps): LiveConnectionResult => {
  const externalData = useEditorExternalRefContext();

  const { error, result } = useLiveConnectionResponse({
    url,
    options,
    source,
  });

  useEffect(() => {
    if (
      result &&
      variableName &&
      result.value != null &&
      typeof result.value !== 'symbol'
    ) {
      externalData.set(variableName, resultToInjectableExternalData(result));
    }
  }, [blockId, externalData, result, variableName]);

  return { error, result };
};
