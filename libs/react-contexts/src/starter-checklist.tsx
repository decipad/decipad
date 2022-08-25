import {
  createContext,
  FC,
  ReactNode,
  useCallback,
  useContext,
  useReducer,
} from 'react';
import { BaseElement, ELEMENT_EXPRESSION } from '@decipad/editor-types';
import { ClientEvent, ClientEventsContext } from '@decipad/client-events';

type ComponentList = 'widget' | 'test';

export interface StarterChecklist {
  items: Record<
    ComponentList,
    {
      text: string;
      state: boolean;
    }
  >;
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
  if (!state.items.widget.state) {
    switch (action.type) {
      case 'element interaction':
        if (action.element.type === ELEMENT_EXPRESSION) {
          newState.items.widget.state = true;
          return newState;
        }
        break;
    }
  }
  return state;
};

const initialValue: StarterChecklist = {
  items: {
    widget: {
      text: 'Interact with a widget',
      state: false,
    },
    test: {
      text: 'Testing',
      state: true,
    },
  },
};

const StarterContext = createContext<StarterChecklist>(initialValue);

export const StarterChecklistContextProvider: FC<{ children?: ReactNode }> = ({
  children,
}) => {
  const [checklist, checklistDispatch] = useReducer(reducer, initialValue);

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
