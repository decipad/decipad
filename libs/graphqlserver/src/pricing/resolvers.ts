import { resource } from '@decipad/backend-resources';
import { CreditsPlanRecord, GraphqlContext } from '@decipad/backendtypes';
import { Resolvers, CreditsPlan } from '@decipad/graphqlserver-types';

function creditsPlanRecordToGraphql(
  record: CreditsPlanRecord | undefined
): CreditsPlan | null {
  if (!record) return null;
  return record as CreditsPlan;
}

const workspaces = resource('workspace');

const getCreditsPlan = async (
  creditsPlanId: string,
  workspaceId: string,
  context: GraphqlContext
): Promise<CreditsPlanRecord> => {
  await workspaces.expectAuthorizedForGraphql({
    context,
    recordId: workspaceId,
    minimumPermissionType: 'WRITE',
  });
};

const resolvers: Resolvers = {
  Query: {
    async getCreditsPlan(creditsPlan, workspaceId) {
      return creditsPlanRecordToGraphql(
        await getCreditsPlan(creditsPlan.id, workspaceId)
      );
    },
  },
};

export default resolvers;
