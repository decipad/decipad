import { ImportElementSource } from '@decipad/editor-types';
import { ExternalDataSourceFragmentFragment } from '@decipad/graphql-client';
import { Result } from '@decipad/remote-computer';
import { assert, generatedNames } from '@decipad/utils';
import { useReducer } from 'react';

export type CreateIntegrationState = {
  stage: 'connect' | 'map';

  connectionType: ImportElementSource;

  externalData: ExternalDataSourceFragmentFragment | undefined;
  result: Result.Result | undefined;

  varName: string;
};

type CreateIntegrationActions =
  | {
      action: 'setExternalData';
      externalData: ExternalDataSourceFragmentFragment | undefined;
    }
  | {
      action: 'setResultPreview';
      result: Result.Result | undefined;
    }
  | { action: 'continue' }
  | { action: 'back' }
  | {
      action: 'set-stage';
      stage: CreateIntegrationState['stage'];
    }
  | {
      action: 'set-var-name';
      varName: string;
    };

const reducer = (
  state: CreateIntegrationState,
  action: CreateIntegrationActions
): CreateIntegrationState => {
  switch (action.action) {
    case 'setExternalData':
      return {
        ...state,
        externalData: action.externalData,
      };
    case 'setResultPreview':
      return {
        ...state,
        result: action.result,
      };
    case 'continue':
      if (state.stage === 'connect') {
        return {
          ...state,
          stage: 'map',
        };
      }
      return state;
    case 'back':
      assert(
        state.stage !== 'connect',
        'shouldnt call back when stage is `connect`'
      );
      return {
        ...state,
        stage: 'connect',
      };
    case 'set-stage':
      return {
        ...state,
        stage: action.stage,
      };
    case 'set-var-name':
      return {
        ...state,
        varName: action.varName,
      };
  }
};

const initialState = (
  connectionType: ImportElementSource
): CreateIntegrationState => ({
  stage: 'connect',

  connectionType,

  externalData: undefined,
  result: undefined,

  varName: generatedNames(),
});

export const useCreateIntegrationState = (
  connectionType: ImportElementSource
) => {
  return useReducer(reducer, initialState(connectionType));
};
