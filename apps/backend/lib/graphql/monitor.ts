import { ApolloServerPlugin } from 'apollo-server-plugin-base';
import {
  withScope,
  Handlers,
  captureException,
  captureMessage,
} from '@sentry/serverless';
import { monitor as monitorConfig } from '../config';

const {
  sentry: { dsn: sentryDSN },
} = monitorConfig();

const hasSentry = !!sentryDSN;

export default {
  requestDidStart() {
    return {
      didEncounterErrors(rc) {
        if (!hasSentry) {
          return;
        }
        console.log('has sentry', rc);
        withScope((scope) => {
          console.log('have scope', scope);
          scope.addEventProcessor((event) =>
            Handlers.parseRequest(event, (rc.context as any).event)
          );

          const userId = (rc.context as any).user?.id;
          if (userId) {
            scope.setUser({
              id: userId,
            });
          }

          scope.setTags({
            graphql: rc.operation?.operation || 'parse_err',
            graphqlName:
              (rc.operationName as any) || (rc.request.operationName as any),
          });

          rc.errors.forEach((error) => {
            if (error.path || error.name !== 'GraphQLError') {
              scope.setExtras({
                path: error.path,
              });
              console.log('capturing exception', error);
              captureException(error);
            } else {
              scope.setExtras({});
              console.log('capturing message', error);
              captureMessage(`GraphQLWrongQuery: ${error.message}`);
            }
          });
        });
      },
    };
  },
} as ApolloServerPlugin;
