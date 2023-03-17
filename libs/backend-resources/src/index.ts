import { ConcreteRecord } from '@decipad/backendtypes';
import { expectAuthorized } from '@decipad/services/authorization';
import { getDefined } from '@decipad/utils';
import Boom from '@hapi/boom';
import * as resources from './resources';
import { BackendResource, BackendResourceDef } from './types';

export const resource = <TData extends ConcreteRecord>(
  name: keyof typeof resources
): BackendResource => {
  const def = resources[name] as unknown as BackendResourceDef<TData>;

  const resourceId = (recordId: string) => `${def.name}/${recordId}`;

  const load = async (recordId: string): Promise<TData> => {
    const data = await def.dataTable();
    const rec = await data.get({ id: recordId });
    if (!rec) {
      throw Boom.notFound(`Could not find ${def.name} with id ${recordId}`);
    }
    return rec as TData;
  };

  return {
    async expectAuthorized({ user, recordId, minimumPermissionType }) {
      let rec: TData;

      if (minimumPermissionType === 'READ' && def.isPublic) {
        rec = await load(recordId);
        if (def.isPublic(rec)) {
          return minimumPermissionType;
        }
      }
      try {
        return await expectAuthorized({
          user,
          resource: resourceId(recordId),
          minimumPermissionType,
        });
      } catch (err) {
        if (!def.delegateAccessToParentResource) {
          throw err;
        }
        rec ??= await load(recordId);
        const parentResourceId = getDefined(def.parentResourceUriFromRecord)(
          rec
        );
        return expectAuthorized({
          user,
          resource: parentResourceId,
          minimumPermissionType,
        });
      }
    },

    async getResourceIds(recordId) {
      const resourceIds = [resourceId(recordId)];
      if (!def.delegateAccessToParentResource) {
        return resourceIds;
      }
      const rec = await load(recordId);
      resourceIds.push(getDefined(def.parentResourceUriFromRecord)(rec));
      return resourceIds;
    },
  };
};
