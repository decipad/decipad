import { z } from 'zod';
import {
  ZodOpenApiObject,
  createDocument,
  extendZodWithOpenApi,
} from 'zod-openapi';
import { pathsSpec } from './pathsSpec';

extendZodWithOpenApi(z);

export const apiSpec = (domain: string): ZodOpenApiObject =>
  createDocument({
    openapi: '3.0.1',
    info: {
      title: 'Create and modify a Decipad notebook',
      description: `Create and modify a Decipad notebook where you can build a numerical model, adding and manipulating text, tables, data views, sliders.
Column names and variable names must not have spaces or weird characters in them.`,
      version: 'v1',
    },
    servers: [
      {
        url: domain,
      },
    ],
    paths: pathsSpec(),
  });
