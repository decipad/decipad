import {
  createContext,
  FC,
  ReactNode,
  useCallback,
  useContext,
  useReducer,
} from 'react';
import { BaseElement, ElementKind } from '@decipad/editor-types';
import { ClientEvent, ClientEventsContext } from '@decipad/client-events';

export interface StarterChecklist {
  interactions: Partial<Record<ElementKind, number>>;
  creations: Partial<Record<ElementKind, number>>;
  cache: WeakMap<BaseElement, boolean>;
}

export type StarterChecklistActions = {
  type: 'element interaction' | 'element creation';
  element: BaseElement;
};

const reducer = (
  state: StarterChecklist,
  action: StarterChecklistActions
): StarterChecklist => {
  const newState = { ...state };

  if (newState.cache.has(action.element)) {
    console.log("cache hit");
    return newState;
  }
  console.log("no cache hit")

  newState.cache.set(action.element, true);
  switch (action.type) {
    case 'element interaction':
      if (newState.interactions[action.element.type] === undefined) {
        newState.interactions[action.element.type] = 1;
        return newState;
      }
      newState.interactions[action.element.type]! += 1;
      return newState;
    case 'element creation':
      if (newState.creations[action.element.type] === undefined) {
        newState.creations[action.element.type] = 1;
        return newState;
      }
      newState.creations[action.element.type]! += 1;
      return newState;
  }
};

const initialValue: StarterChecklist = {
  interactions: {},
  creations: {},
  cache: new WeakMap(),
};

const StarterContext = createContext<StarterChecklist>(initialValue);

export const StarterChecklistContextProvider: FC<{ children?: ReactNode }> = ({
  children,
}) => {
  const [checklist, checklistDispatch] = useReducer(reducer, initialValue);
  console.log(checklist);
  const analytics = useContext(ClientEventsContext);
  const userEvents = useCallback(
    (clientEvent: ClientEvent) => {
      if (
        clientEvent.type === 'action' &&
        (clientEvent.action === 'element interaction' ||
          clientEvent.action === 'element creation')
      ) {
        checklistDispatch({
          type: clientEvent.action,
          element: clientEvent.props.element,
        });
      }
      analytics(clientEvent);
    },
    [analytics]
  );

  return (
    <StarterContext.Provider value={checklist}>
      <ClientEventsContext.Provider value={userEvents}>
        {children}
      </ClientEventsContext.Provider>
    </StarterContext.Provider>
  );
};

export const useChecklist = () => useContext(StarterContext);
