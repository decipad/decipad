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
import { ElementKind } from '@decipad/editor-types';
import { ClientEvent, ClientEventsContext } from '@decipad/client-events';

export type ComponentList = ElementKind & ('p' | 'exp' | 'code_line');

export interface StarterChecklistType {
  items: Record<
    ComponentList,
    {
      text: string;
      state: boolean;
      type: 'creation' | 'interaction';
    }
  >;
}

export type StarterChecklistActions = {
  type: 'element interaction' | 'element creation';
  element: ComponentList;
};

const reducer = (
  state: StarterChecklistType,
  action: StarterChecklistActions
): StarterChecklistType => {
  const newState = { ...state };

  if (newState.items[action.element].state) return newState;

  switch (action.type) {
    case 'element interaction':
      if (newState.items[action.element].type === 'interaction') {
        newState.items[action.element].state = true;
        return newState;
      }
      break;
    case 'element creation':
      if (newState.items[action.element].type === 'creation') {
        newState.items[action.element].state = true;
        return newState;
      }
      break;
  }
  return state;
};

const initialValue: StarterChecklistType = {
  items: {
    exp: {
      text: 'Interact with a widget',
      state: false,
      type: 'interaction',
    },
    p: {
      text: 'Create a new paragraph',
      state: false,
      type: 'creation',
    },
    code_line: {
      text: 'Create a code line',
      state: false,
      type: 'creation',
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
      if (!loaded) return;
      if (
        clientEvent.type === 'action' &&
        (clientEvent.action === 'element interaction' ||
          clientEvent.action === 'element creation')
      ) {
        // Make sure that we have an element in the checklist so we can safely cast it.
        if (
          Object.keys(checklist.items).includes(clientEvent.props.element.type)
        ) {
          checklistDispatch({
            type: clientEvent.action,
            element: clientEvent.props.element.type as ComponentList,
          });
        }
      }
      analytics(clientEvent);
    },
    [analytics, loaded, checklist.items]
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
