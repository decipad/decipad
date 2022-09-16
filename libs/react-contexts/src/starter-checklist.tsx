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

// Restrict to element kinds, or a pretend "duplicate notebook" component
export type ComponentList =
  | (ElementKind & ('p' | 'exp' | 'code_line'))
  | 'duplicateButton';

interface ComponentProps {
  component: ComponentList;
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
  items: Array<ComponentProps>;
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

  let item;
  switch (action.type) {
    case 'element interaction':
      item = newState.items.find(
        (i) => i.component === action.element && i.type === 'interaction'
      );
      if (!item || item.state) return newState;
      item.state = true;
      return newState;

    case 'element creation':
      item = newState.items.find(
        (i) => i.component === action.element && i.type === 'creation'
      );
      if (!item || item.state) return newState;
      item.state = true;
      return newState;

    case 'complete checklist':
      newState.completed = true;
      return newState;
    case 'hide checklist':
      newState.hidden = true;
      return newState;
  }
};

const initialValue: StarterChecklistType = {
  items: [
    {
      component: 'duplicateButton',
      text: 'Duplicate this notebook',
      state: false,
      type: 'interaction',
    },
    {
      component: 'exp',
      text: 'Interact with a widget',
      state: false,
      type: 'interaction',
    },
    {
      component: 'p',
      text: 'Create a new paragraph',
      state: false,
      type: 'creation',
    },
    {
      component: 'code_line',
      text: 'Create a code line',
      state: false,
      type: 'creation',
    },
  ],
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
          clientEvent.action === 'element creation' ||
          clientEvent.action === 'notebook duplicated')
      ) {
        if (clientEvent.action === 'notebook duplicated') {
          const text = checklist.items.find(
            (i) => i.component === 'duplicateButton'
          )?.text;
          if (!text) return;
          checklistDispatch({
            type: 'element interaction',
            element: 'duplicateButton',
          });
          onStateChange({
            type: 'newGoal',
            goalName: text,
          });
          return;
        }

        // Make sure that we have an element in the checklist so we can safely cast it.
        if (
          checklist.items.some(
            (i) => i.component === clientEvent.props.element.type
          )
        ) {
          const item = checklist.items.find(
            (i) => i.component === clientEvent.props.element.type
          );
          if (!item) return;
          checklistDispatch({
            type: clientEvent.action,
            element: item.component,
          });
          onStateChange({
            type: 'newGoal',
            goalName: item.text,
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
