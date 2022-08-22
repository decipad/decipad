import {
  createContext,
  FC,
  ReactNode,
  useCallback,
  useContext,
  useReducer,
} from 'react';
import { ClientEvent, ClientEventsContext } from '@decipad/client-events';
import { ElementKind } from '@decipad/editor-types';

export interface StarterChecklist {
  interactions: Partial<Record<ElementKind, number>>;
  creations: Partial<Record<ElementKind, number>>;
}

export type StarterChecklistActions =
  | {
      type: 'interact-element';
      element: ElementKind;
    }
  | {
      type: 'creation-element';
      element: ElementKind;
    };

const reducer = (
  state: StarterChecklist,
  action: StarterChecklistActions
): StarterChecklist => {
  const newState = { ...state };
  switch (action.type) {
    case 'interact-element':
      if (newState.interactions[action.element] === undefined) {
        newState.interactions[action.element] = 1;
        return newState;
      }
      newState.interactions[action.element]! += 1;
      return newState;
    case 'creation-element':
      if (newState.creations[action.element] === undefined) {
        newState.creations[action.element] = 1;
        return newState;
      }
      newState.creations[action.element]! += 1;
      return newState;
  }
};

const initialValue: StarterChecklist = { interactions: {}, creations: {} };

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
          clientEvent.action === 'slash command')
      ) {
        if (clientEvent.action === 'element interaction') {
          checklistDispatch({
            type: 'interact-element',
            element: clientEvent.props.element,
          });
        } else {
          checklistDispatch({
            type: 'creation-element',
            element: clientEvent.props.command,
          });
        }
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
