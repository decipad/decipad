import { ExternalDataSourceFragmentFragment } from '@decipad/graphql-client';
import { Result } from '@decipad/remote-computer';
import { generatedNames } from '@decipad/utils';
import { useReducer } from 'react';

type CreateIntegrationState = {
  stage: 'connect' | 'map';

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
      stage: CreateIntegrationState['stage'] | 'pick-integration';
    }
  | {
      action: 'set-var-name';
      varName: string;
    };

const reducer =
  (onCreate: () => void, onAbort: () => void) =>
  (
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
        onCreate();
        return state;
      case 'back':
        if (state.stage === 'map') {
          return {
            ...state,
            stage: 'connect',
          };
        }

        onAbort();
        return state;
      case 'set-stage':
        if (action.stage === 'pick-integration') {
          onAbort();
          return state;
        }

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

const initialState = (): CreateIntegrationState => ({
  stage: 'connect',

  externalData: undefined,
  result: undefined,

  varName: generatedNames(),
});

export const useCreateIntegrationState = (
  onCreate: () => void,
  onAbort: () => void
) => {
  const curriedReducer = reducer(onCreate, onAbort);

  return useReducer(curriedReducer, initialState());
};
