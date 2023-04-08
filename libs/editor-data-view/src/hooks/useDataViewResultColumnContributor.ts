import { Result } from '@decipad/computer';
import { useEffect } from 'react';
import { useDataViewResult } from '../contexts/DataViewResultContext';
import { AggregationKind } from '../types';

interface UseDataViewResultColumnContributorProps {
  result: Result.Result;
  columnName: string;
  aggregationKind?: AggregationKind;
  rounding?: string;
}

export const useDataViewResultColumnContributor = ({
  result,
  columnName,
}: UseDataViewResultColumnContributorProps) => {
  const dataViewResult = useDataViewResult();

  useEffect(() => {});
};
