import { Result } from '@decipad/computer';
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
}: UseDataViewResultColumnContributorProps) => {
  const dataViewResult = useDataViewResult();
};
