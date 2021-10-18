import { QueryHookOptions, QueryResult, useQuery } from '@apollo/client';
import {
  GetWorkspaceById,
  GetWorkspaceByIdVariables,
  GET_WORKSPACE_BY_ID,
} from '@decipad/queries';

export const useGetWorkspaceById = (
  options: QueryHookOptions<GetWorkspaceById, GetWorkspaceByIdVariables>
): QueryResult<GetWorkspaceById, GetWorkspaceByIdVariables> =>
  useQuery<GetWorkspaceById, GetWorkspaceByIdVariables>(
    GET_WORKSPACE_BY_ID,
    options
  );
