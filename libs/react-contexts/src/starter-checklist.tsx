import {
  createContext,
  FC,
  ReactNode,
  useCallback,
  useContext,
  useEffect,
  useReducer,
  useRef,
} from 'react';
// @ts-ignore
import confetti from 'canvas-confetti';
import { ElementKind } from '@decipad/editor-types';
import { ClientEvent, ClientEventsContext } from '@decipad/client-events';
import { cloneDeep } from 'lodash';
import { noop } from '@decipad/utils';

// Restrict to element kinds, or a pretend "duplicate notebook" component
export type ComponentList = ElementKind | 'duplicateButton' | 'shareButton';
export type ChecklistGoals =
  | 'Create your first input variable'
  | 'Create your first calculation'
  | 'Edit the calculation'
  | 'Duplicate this notebook'
  | 'Share this notebook';

interface ComponentProps {
  component: ComponentList;
  id: number;
  text: ChecklistGoals;
  state: boolean;
  type: 'creation' | 'interaction';
  parent?: ElementKind;
  variant?: string;
}

export type StarterChecklistStateChange =
  | {
      type: 'newGoal';
      goalName: ChecklistGoals;
    }
  | {
      type: 'hide';
    };

export interface StarterChecklistType {
  items: Array<ComponentProps>;
  hidden: boolean;
  confettiUsed: boolean;
  onStateChange: (props: StarterChecklistStateChange) => void;
}

export type StarterChecklistActions =
  | 'element interaction'
  | 'element creation'
  | 'hide checklist';

const reducer = (
  state: StarterChecklistType,
  action: { type: StarterChecklistActions; id: number }
): StarterChecklistType => {
  const newState = cloneDeep(state);

  let item: ComponentProps | undefined;
  switch (action.type) {
    case 'element interaction':
      item = newState.items.find((i) => i.id === action.id);
      if (!item || item.state) return state;
      item.state = true;

      break;

    case 'element creation':
      item = newState.items.find((i) => i.id === action.id);
      if (!item || item.state) return state;
      item.state = true;
      break;

    case 'hide checklist':
      newState.hidden = true;
      break;
  }

  // If all the items are completed, use the confetti.
  if (newState.items.filter((n) => n.state).length === newState.items.length) {
    newState.confettiUsed = true;
  }
  if (item) {
    newState.onStateChange({
      type: 'newGoal',
      goalName: item.text,
    });
  }
  return newState;
};

const initialValue: StarterChecklistType = {
  items: [
    {
      id: 1,
      component: 'exp',
      parent: 'def',
      variant: 'expression',
      text: 'Create your first input variable',
      state: false,
      type: 'interaction',
    },
    {
      id: 2,
      component: 'code_line',
      text: 'Create your first calculation',
      state: false,
      type: 'creation',
    },
    {
      id: 3,
      component: 'code_line',
      text: 'Edit the calculation',
      state: false,
      type: 'interaction',
    },
    {
      id: 4,
      component: 'shareButton',
      text: 'Share this notebook',
      state: false,
      type: 'interaction',
    },
  ],
  hidden: false,
  confettiUsed: false,
  onStateChange: noop,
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
  nonEditorGoals: {
    shared: boolean;
  };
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
      newStarting.onStateChange = onStateChange;

      let counter = 0;
      for (const item of Object.values(newStarting.items)) {
        if (initialState.goals.includes(item.text)) {
          item.state = true;
          counter += 1;
        }
      }

      newStarting.hidden = initialState.hide;
      if (counter === newStarting.items.length) {
        newStarting.confettiUsed = true;
      }
      return newStarting;
    }
  );

  // Sharing notebook comes from the topbar, which is outside the editor.
  // So I need to change that state outside of this component and then
  // pass it as initial state and listen to those changes in this useEffect.
  useEffect(() => {
    if (initialState.nonEditorGoals.shared) {
      checklistDispatch({
        id: 4,
        type: 'element interaction',
      });
    }
  }, [initialState.nonEditorGoals]);

  // Default to checklist confetti used, which comes from the DB.
  // if then they become different, it means the user has
  // completed the checklist.
  const confettiRef = useRef(checklist.confettiUsed);

  useEffect(() => {
    if (checklist.confettiUsed && !confettiRef.current) {
      confetti({
        particleCount: 150,
      });
      confettiRef.current = true;
    }
  }, [checklist]);

  const analytics = useContext(ClientEventsContext);
  const userEvents = useCallback(
    (clientEvent: ClientEvent) => {
      if (!loaded) return;

      if (clientEvent.type === 'action') {
        if (clientEvent.action === 'element interaction') {
          const item = checklist.items.find((i) => {
            // Some items have duplicated.
            if (i.type !== 'interaction') return;
            // Used for widgets and such
            if (i.parent && i.variant) {
              return (
                i.component === clientEvent.props.element &&
                i.parent === clientEvent.props.parent &&
                clientEvent.props.variant === i.variant
              );
            }
            return i.component === clientEvent.props.element;
          });
          if (!item) return;

          checklistDispatch({ id: item.id, type: clientEvent.action });
        } else if (clientEvent.action === 'element creation') {
          const item = checklist.items.find(
            (i) =>
              i.component === clientEvent.props.element && i.type === 'creation'
          );
          if (!item) return;

          checklistDispatch({ id: item.id, type: clientEvent.action });
        }
      }
      analytics(clientEvent);
    },
    [analytics, loaded, checklist.items]
  );

  const hideChecklist = useCallback(() => {
    checklistDispatch({ type: 'hide checklist', id: 0 });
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
