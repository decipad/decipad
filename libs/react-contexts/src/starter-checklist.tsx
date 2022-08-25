import {
  createContext,
  FC,
  ReactNode,
  useCallback,
  useContext,
  useReducer,
} from 'react';
import {
  BaseElement,
  ELEMENT_EXPRESSION,
  ELEMENT_PARAGRAPH,
} from '@decipad/editor-types';
import { ClientEvent, ClientEventsContext } from '@decipad/client-events';
import { useNotebookState } from '@decipad/notebook-state';

type ComponentList = 'widget' | 'paragraphCreation';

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
      case 'element creation':
        if (action.element.type === ELEMENT_PARAGRAPH) {
          newState.items.paragraphCreation.state = true;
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
    paragraphCreation: {
      text: 'Create a new paragraph',
      state: false,
    },
  },
};

const StarterContext = createContext<StarterChecklist>(initialValue);

export const StarterChecklistContextProvider: FC<{ children?: ReactNode }> = ({
  children,
}) => {
  const [checklist, checklistDispatch] = useReducer(reducer, initialValue);

  const state = useNotebookState();

  const analytics = useContext(ClientEventsContext);
  const userEvents = useCallback(
    (clientEvent: ClientEvent) => {
      if (
        clientEvent.type === 'action' &&
        clientEvent.action === 'element interaction'
      ) {
        checklistDispatch({
          type: clientEvent.action,
          element: clientEvent.props.element,
        });
      } else if (
        clientEvent.type === 'action' &&
        clientEvent.action === 'element creation' &&
        state.loadedFromRemote &&
        state.loadedFromLocal
      ) {
        // we only care about events after the entire notebook state has been loaded
        checklistDispatch({
          type: clientEvent.action,
          element: clientEvent.props.element,
        });
      }
      analytics(clientEvent);
    },
    [analytics, state.loadedFromLocal, state.loadedFromRemote]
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
