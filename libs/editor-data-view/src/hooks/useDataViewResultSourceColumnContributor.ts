import { Result } from '@decipad/computer';
import { useEffect } from 'react';
import { useDataViewResult } from '../contexts/DataViewResultContext';
import { AggregationKind } from '../types';

interface UseDataViewResultSourceColumnContributorProps {
  result: Result.Result;
  columnName: string;
  aggregationKind?: AggregationKind;
  rounding?: string;
}

export const useDataViewResultSourceColumnContributor = ({
  result,
  columnName,
}: UseDataViewResultSourceColumnContributorProps) => {
  const dataViewResult = useDataViewResult();

  useEffect(() => {});
};
