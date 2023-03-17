import type {
  ApolloServerPlugin,
  GraphQLRequestContext,
} from 'apollo-server-plugin-base';
import { withScope, captureException } from '@sentry/serverless';
import { GraphqlContext } from '@decipad/backendtypes';
import { boomify } from '@hapi/boom';
import { UserInputError, ForbiddenError } from 'apollo-server-lambda';

const onError = (rc: GraphQLRequestContext) => {
  withScope((scope) => {
    scope.clear();
    scope.setTag('kind', rc.operationName);
    scope.setExtra('query', rc.request.query);
    scope.setExtra('variables', rc.request.variables);
    if (rc.errors) {
      for (const error of rc.errors) {
        // eslint-disable-next-line no-console
        if (error.path || error.name !== 'GraphQLError') {
          scope.addBreadcrumb({
            category: 'query-path',
            message: error?.path?.join(' > '),
            level: 'debug',
          });
          scope.setExtras({
            path: error.path,
          });
        }

        const { originalError } = error;
        if (originalError instanceof Error) {
          if (
            originalError instanceof UserInputError ||
            originalError instanceof ForbiddenError
          ) {
            continue;
          }
          const boom = boomify(originalError);
          if (!boom.isServer) {
            continue;
          }
          // eslint-disable-next-line no-console
          console.error('server error detected by graphql monitor', error);
        }

        const contextWithUser = rc as unknown as GraphqlContext;

        const userId = contextWithUser.user?.id;
        if (userId) {
          scope.setUser({
            id: userId,
          });
        }
        captureException(error, scope);
      }
    }
  });
};

export const monitor: ApolloServerPlugin = {
  async requestDidStart(rc: GraphQLRequestContext) {
    if (rc.errors) {
      onError(rc);
    }
    return {
      async didEncounterErrors(): Promise<void> {
        onError(rc);
      },
      async parsingDidStart() {
        return async (err: Error | undefined) => {
          if (err) {
            // eslint-disable-next-line no-console
            console.error(err);
          }
        };
      },
    };
  },
};
