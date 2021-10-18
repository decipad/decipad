import { QueryHookOptions, QueryResult, useQuery } from '@apollo/client';
import {
  GetPadById,
  GetPadByIdVariables,
  GET_PAD_BY_ID,
} from '@decipad/queries';

export const useGetPadById = (
  options: QueryHookOptions<GetPadById, GetPadByIdVariables>
): QueryResult<GetPadById, GetPadByIdVariables> =>
  useQuery<GetPadById, GetPadByIdVariables>(GET_PAD_BY_ID, options);
