import {
  createContext,
  FC,
  ReactNode,
  useCallback,
  useContext,
  useReducer,
  useState,
} from 'react';
// @ts-ignore
import confetti from 'canvas-confetti';
import { BaseElement } from '@decipad/editor-types';
import { ClientEvent, ClientEventsContext } from '@decipad/client-events';

export type ComponentList = 'widget' | 'textCreation' | 'codelineCreation';

export interface StarterChecklistType {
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
  state: StarterChecklistType,
  action: StarterChecklistActions
): StarterChecklistType => {
  const newState = { ...state };

  switch (action.type) {
    case 'element interaction':
      if (action.element.type === 'exp' && !newState.items.widget.state) {
        newState.items.widget.state = true;
        return newState;
      }
      break;
    case 'element creation':
      if (
        action.element.type === 'p' ||
        action.element.type === 'h2' ||
        action.element.type === 'h3' ||
        !newState.items.textCreation.state
      ) {
        newState.items.textCreation.state = true;
        return newState;
      }
      if (
        action.element.type === 'code_line' &&
        !newState.items.codelineCreation.state
      ) {
        newState.items.codelineCreation.state = true;
        return newState;
      }
      break;
  }
  return state;
};

const initialValue: StarterChecklistType = {
  items: {
    widget: {
      text: 'Interact with a widget',
      state: false,
    },
    textCreation: {
      text: 'Create a new paragraph',
      state: false,
    },
    codelineCreation: {
      text: 'Create a code line',
      state: false,
    },
  },
};

const StarterContext = createContext<StarterChecklistType>(initialValue);

export const StarterChecklistContextProvider: FC<{
  loaded?: boolean;
  children?: ReactNode;
}> = ({ loaded = true, children }) => {
  const [checklist, checklistDispatch] = useReducer(reducer, initialValue);
  const [confettiUsed, setConfettiUsed] = useState(false);

  if (
    Object.values(checklist.items).filter((i) => i.state).length ===
      Object.keys(checklist.items).length &&
    !confettiUsed
  ) {
    confetti({
      particleCount: 150,
    });
    setConfettiUsed(true);
  }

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
        loaded
      ) {
        // we only care about events after the entire notebook state has been loaded
        checklistDispatch({
          type: clientEvent.action,
          element: clientEvent.props.element,
        });
      }
      analytics(clientEvent);
    },
    [analytics, loaded]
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
