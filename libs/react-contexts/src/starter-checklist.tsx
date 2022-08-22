import { createContext, FC, ReactNode, useContext, useReducer } from 'react';
import { ClientEvent, ClientEventsContext } from '@decipad/client-events';
import { ElementKind } from '@decipad/editor-types';

export type StarterChecklist = Partial<Record<ElementKind, number>>;

export type StarterChecklistActions = {
  type: 'interact-element';
  element: ElementKind;
};

const reducer = (
  state: StarterChecklist,
  action: StarterChecklistActions
): StarterChecklist => {
  const newState = { ...state };
  switch (action.type) {
    case 'interact-element':
      if (newState[action.element] === undefined) {
        newState[action.element] = 0;
        return newState;
      }
      newState[action.element]! += 1;
      return newState;
  }
};

const initialValue: StarterChecklist = {};

const StarterContext = createContext<StarterChecklist>(initialValue);

export const StarterChecklistContextProvider: FC<{ children?: ReactNode }> = ({
  children,
}) => {
  const [checklist, checklistDispatch] = useReducer(reducer, initialValue);
  const analytics = useContext(ClientEventsContext);

  return (
    <StarterContext.Provider value={checklist}>
      <ClientEventsContext.Provider
        value={(clientEvent: ClientEvent) => {
          if (
            clientEvent.type === 'action' &&
            clientEvent.action === 'element interaction'
          ) {
            // insert business logic here.
            checklistDispatch({ type: 'interact-element', element: 'slider' });
          }
          analytics(clientEvent);
        }}
      >
        {children}
      </ClientEventsContext.Provider>
    </StarterContext.Provider>
  );
};

export const useChecklist = () => useContext(StarterContext);
