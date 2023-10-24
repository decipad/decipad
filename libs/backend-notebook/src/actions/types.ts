import { RootEditor } from '@decipad/editor-types';
import { PromiseOrType } from '@decipad/utils';
import { BackendNotebook } from '../types';

export type ActionHandler<
  TParams extends Record<string, unknown> = Record<string, unknown>,
  TRet = unknown
> = (editor: RootEditor, params: TParams) => PromiseOrType<TRet>;

export type ActionParams<
  TActionName extends keyof BackendNotebook,
  TAction extends BackendNotebook[TActionName] = BackendNotebook[TActionName]
> = Parameters<TAction>[0];

export type ActionResult<
  TActionName extends keyof BackendNotebook,
  TAction extends BackendNotebook[TActionName] = BackendNotebook[TActionName]
> = ReturnType<TAction>;

export type ActionName = keyof BackendNotebook;

type ResponseCode = '200';

interface PropDesc {
  type: string;
  items?: PropDesc;
  description: string;
}

interface VoidResponseSpec {
  description: string;
}

interface SchemaResponseSpec {
  description: string;
  schemaName: string;
  schema?: {
    type: string;
    properties: Record<string, PropDesc>;
  };
}

type ResponseSpec = VoidResponseSpec | SchemaResponseSpec;

export interface Action<k extends ActionName> {
  handler: ActionHandler<ActionParams<k>, ActionResult<k>>;
  summary: string;
  responses: Record<ResponseCode, ResponseSpec>;
  validateParams: (
    params: Record<string, unknown>
  ) => params is ActionParams<k>;
}

export type Actions = {
  [k in ActionName]: Action<k>;
};
