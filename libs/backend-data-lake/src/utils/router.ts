/* eslint-disable no-await-in-loop */
import { match } from 'path-to-regexp';
import { Handler, User } from '@decipad/backendtypes';
import type { APIGatewayProxyEventV2 as APIGatewayProxyEvent } from 'aws-lambda';
import { notFound } from '@hapi/boom';

export interface Route {
  method: 'GET' | 'POST' | 'PUT' | 'DELETE';
  path: string;
  handler: (
    req: APIGatewayProxyEvent,
    user: User | undefined,
    params: Record<string, string | string[] | undefined>
  ) => Promise<object | null>;
}

export const router = (routes: Route[]): Handler => {
  const matchRoutes = routes.map((r) => match(r.path));
  return async (req, user) => {
    console.warn('req', req);
    let routeIndex = -1;
    for (const route of routes) {
      routeIndex += 1;
      if (route.method !== req.requestContext.http.method) {
        continue;
      }
      const matchRoute = matchRoutes[routeIndex];
      const result = matchRoute(req.rawPath);
      if (result) {
        // match
        return {
          statusCode: 200,
          headers: {
            'Content-Type': 'application/json; charset=utf-8',
          },
          body: JSON.stringify(await route.handler(req, user, result.params)),
        };
      }
    }
    throw notFound('Route not found');
  };
};
