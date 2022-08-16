import {
  Result,
  InjectableExternalData,
  deserializeType,
  Table,
} from '@decipad/computer';
import { ImportElementSource } from '@decipad/editor-types';
import { useEditorExternalRefContext } from '@decipad/react-contexts';
import { ResultTable } from 'libs/language/src/interpreter/interpreter-types';
import { Column } from 'libs/language/src/result';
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
  switch (result.type.kind) {
    case 'type-error':
      return {
        type: deserializeType(result.type),
        value: Result.UnknownValue,
      };
    case 'table': {
      const resultTable = result.value as ResultTable;
      const columns = result.type.columnNames.map((_, index) =>
        Column.fromValues(resultTable.values[index])
      );
      return {
        type: deserializeType(result.type),
        value: new Table(columns, result.type.columnNames),
      };
    }
  }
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
