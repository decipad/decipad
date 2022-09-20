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
import {
  ClientEvent,
  ClientEventsContext,
  Interactions,
} from '@decipad/client-events';

// Restrict to element kinds, or a pretend "duplicate notebook" component
export type ComponentList = ElementKind | 'duplicateButton' | 'shareButton';

interface ComponentProps {
  component: ComponentList;
  text: string;
  state: boolean;
  type: 'creation' | 'interaction';
  parent?: ElementKind;
  variant?: string;
  interaction?: Interactions;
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
      interaction?: Interactions;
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
      item = newState.items.find((i) => {
        if (i.interaction) {
          return (
            i.component === action.element &&
            i.interaction === action.interaction
          );
        }
        return i.component === action.element;
      });

      if (!item || item.state) return newState;
      item.state = true;
      return newState;

    case 'element creation':
      item = newState.items.find((i) => {
        if (i.interaction) {
          return (
            i.component === action.element &&
            i.interaction === action.interaction
          );
        }
        return i.component === action.element;
      });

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
      component: 'code_line',
      text: 'Create your first variable',
      state: false,
      type: 'creation',
      interaction: 'variable creation',
    },
    {
      component: 'p',
      text: 'Create a new paragraph',
      state: false,
      type: 'creation',
    },
    {
      component: 'code_line',
      text: 'Create your first calculation block',
      state: false,
      type: 'creation',
    },
    {
      component: 'shareButton',
      text: 'Share this notebook',
      state: false,
      type: 'interaction',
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
      if (clientEvent.type === 'action') {
        if (
          clientEvent.action === 'notebook duplicated' ||
          clientEvent.action === 'notebook shared'
        ) {
          const item = checklist.items.find((i) => {
            if (clientEvent.action === 'notebook duplicated') {
              return i.component === 'duplicateButton';
            }
            return i.component === 'shareButton';
          });
          if (!item) return;
          checklistDispatch({
            type: 'element interaction',
            element: item.component,
          });
          onStateChange({
            type: 'newGoal',
            goalName: item.text,
          });
          return;
        }
        if (clientEvent.action === 'element interaction') {
          const item = checklist.items.find(
            (i) => i.component === clientEvent.props.element
          );
          if (!item) return;

          checklistDispatch({
            type: 'element creation',
            element: item.component,
          });
          onStateChange({
            type: 'newGoal',
            goalName: item.text,
          });
        } else if (clientEvent.action === 'element creation') {
          const item = checklist.items.find((i) => {
            if (i.interaction) {
              return (
                i.component === clientEvent.props.element &&
                i.interaction === clientEvent.props.interactionType
              );
            }
            return i.component === clientEvent.props.element;
          });
          if (!item) return;

          if (item.interaction) {
            checklistDispatch({
              type: 'element creation',
              element: item.component,
              interaction: item.interaction,
            });
          } else {
            checklistDispatch({
              type: 'element creation',
              element: item.component,
            });
          }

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
