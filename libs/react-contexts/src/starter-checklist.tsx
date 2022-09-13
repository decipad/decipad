import {
  createContext,
  FC,
  ReactNode,
  useCallback,
  useContext,
  useEffect,
  useReducer,
  useState,
} from 'react';
// @ts-ignore
import confetti from 'canvas-confetti';
import { ElementKind } from '@decipad/editor-types';
import { ClientEvent, ClientEventsContext } from '@decipad/client-events';

export type ComponentList = ElementKind & ('p' | 'exp' | 'code_line');

interface ComponentProps {
  text: string;
  state: boolean;
  type: 'creation' | 'interaction';
}

export type StarterChecklistStateChange =
  | {
      type: 'newGoal';
      goalName: string;
    }
  | {
      type: 'hide';
    };

export interface StarterChecklistType {
  items: Record<ComponentList, ComponentProps>;
  completed: boolean;
  hidden: boolean;
}

export type StarterChecklistActions =
  | {
      type: 'element interaction' | 'element creation';
      element: ComponentList;
    }
  | {
      type: 'hide checklist' | 'complete checklist';
    };

const reducer = (
  state: StarterChecklistType,
  action: StarterChecklistActions
): StarterChecklistType => {
  const newState = { ...state };

  switch (action.type) {
    case 'element interaction':
      if (newState.items[action.element].state) return newState;
      if (newState.items[action.element].type === 'interaction') {
        newState.items[action.element].state = true;
        return newState;
      }
      break;
    case 'element creation':
      if (newState.items[action.element].state) return newState;
      if (newState.items[action.element].type === 'creation') {
        newState.items[action.element].state = true;
        return newState;
      }
      break;
    case 'complete checklist':
      newState.completed = true;
      return newState;
    case 'hide checklist':
      newState.hidden = true;
      return newState;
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
  completed: false,
  hidden: false,
};

const StarterContext = createContext<{
  checklist: StarterChecklistType;
  hideChecklist: () => void;
}>({
  checklist: initialValue,
  hideChecklist: () => {},
});

export interface StarterChecklistInitialState {
  hide: boolean;
  goals: string[];
}

export interface StarterContextProps {
  loaded: boolean;
  children: ReactNode;
  initialState: StarterChecklistInitialState;
  onStateChange: (props: StarterChecklistStateChange) => void;
}

export const StarterChecklistContextProvider: FC<StarterContextProps> = ({
  loaded,
  children,
  initialState,
  onStateChange,
}) => {
  const [checklist, checklistDispatch] = useReducer(
    reducer,
    initialValue,
    (startingState) => {
      const newStarting = { ...startingState };
      let counter = 0;
      for (const item of Object.values(newStarting.items)) {
        if (initialState.goals.includes(item.text)) {
          item.state = true;
          counter += 1;
        }
      }

      newStarting.hidden = initialState.hide;
      if (counter === Object.keys(newStarting.items).length) {
        newStarting.completed = true;
      }
      return newStarting;
    }
  );

  const [confettiUsed, setConfettiUsed] = useState(false);

  useEffect(() => {
    if (
      !checklist.completed &&
      !checklist.hidden &&
      !confettiUsed &&
      Object.values(checklist.items).filter((i) => i.state).length ===
        Object.keys(checklist.items).length
    ) {
      confetti({
        particleCount: 150,
      });
      setConfettiUsed(true);
      checklistDispatch({ type: 'complete checklist' });
    }
  }, [checklist, confettiUsed, onStateChange]);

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
          onStateChange({
            type: 'newGoal',
            goalName:
              checklist.items[clientEvent.props.element.type as ComponentList]
                .text,
          });
        }
      }
      analytics(clientEvent);
    },
    [analytics, loaded, checklist.items, onStateChange]
  );

  const hideChecklist = useCallback(() => {
    checklistDispatch({ type: 'hide checklist' });
    onStateChange({ type: 'hide' });
  }, [onStateChange]);

  return (
    <StarterContext.Provider value={{ checklist, hideChecklist }}>
      <ClientEventsContext.Provider value={userEvents}>
        {children}
      </ClientEventsContext.Provider>
    </StarterContext.Provider>
  );
};

export const useChecklist = () => useContext(StarterContext);
