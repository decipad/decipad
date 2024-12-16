/* eslint decipad/css-prop-named-variable: 0 */
import { useCanUseDom } from '@decipad/react-utils';
import { css, SerializedStyles } from '@emotion/react';
import * as RadixDropdownMenu from '@radix-ui/react-dropdown-menu';
import {
  createContext,
  FC,
  ReactElement,
  ReactNode,
  useCallback,
  useContext,
  useRef,
  useState,
} from 'react';
import { isElement } from 'react-is';

import { hideOnPrint } from 'libs/ui/src/styles/editor-layout';
import { deciOverflowYStyles } from 'libs/ui/src/styles/scrollbars';
import { cssVar, grey500, transparency } from '../../../primitives';
import { TriggerMenuItem } from '../../atoms';
import { CaretDown, CaretUp } from 'libs/ui/src/icons';
import styled from '@emotion/styled';

export const Depth = createContext(0);

const shadow1 = transparency(grey500, 0.02).rgba;
const shadow2 = transparency(grey500, 0.08).rgba;

const defaultStyles = css(
  {
    display: 'flex',
    flexDirection: 'column',
    gap: '2px',
    padding: '6px',
    backgroundColor: cssVar('backgroundMain'),
    boxShadow: `0px 1px 2px ${shadow1}, 0px 2px 12px ${shadow2}`,
    border: `1px solid ${cssVar('borderSubdued')}`,
    borderRadius: '8px',
    maxHeight: 'min(480px, 50vh)',
    overflowX: 'hidden', // safariiiii
  },
  deciOverflowYStyles
);

const triggerStyles = css({
  display: 'contents',
  height: '100%',
  width: '100%',
});

const undropdownifyContentStyles = css({
  '>[data-radix-popper-content-wrapper]': { display: 'contents' },
});

const alwaysTopContentStyles = css({
  zIndex: 400,
  position: 'absolute',
});

export interface RootMenuListProps {
  readonly root: true;
  readonly trigger?: undefined;
  readonly dropdown?: false;
  readonly itemTrigger?: undefined;
}

export interface DropdownRootMenuListProps {
  readonly root: true;
  readonly trigger: ReactNode;
  readonly dropdown?: true;
  readonly itemTrigger?: undefined;
}

export interface MenuItemMenuListProps {
  readonly root?: undefined;
  readonly trigger?: undefined;
  readonly dropdown?: undefined;
  readonly itemTrigger: ReactNode;
}

export type MenuListProps = (
  | RootMenuListProps
  | DropdownRootMenuListProps
  | MenuItemMenuListProps
) & {
  readonly children: ReactNode;
  readonly open?: boolean;
  readonly caret?: boolean;
  readonly disabled?: boolean;
  readonly portal?: boolean;
  readonly modal?: boolean;
  readonly onChangeOpen?: (newOpen: boolean) => void;
  readonly align?: 'center' | 'end' | 'start';
  readonly side?: 'top' | 'right' | 'bottom' | 'left';
  readonly sideOffset?: number;
  readonly container?: HTMLElement;
  readonly styles?: SerializedStyles;
  readonly dataTestid?: string;
};

function getSubElementType(isRoot: boolean | undefined) {
  const DropdownMenuTopElement = isRoot
    ? RadixDropdownMenu.Root
    : RadixDropdownMenu.Sub;

  const DropdownMenuContentElement = isRoot
    ? RadixDropdownMenu.Content
    : RadixDropdownMenu.SubContent;

  const DropdownMenuTriggerElement = isRoot
    ? RadixDropdownMenu.Trigger
    : RadixDropdownMenu.SubTrigger;
  return {
    DropdownMenuTriggerElement,
    DropdownMenuTopElement,
    DropdownMenuContentElement,
  };
}

type MenuListPortalComponentProps = {
  portal: boolean;
  children: ReactNode;
  container?: HTMLElement;
};

const DropdownMenuPortalElement = ({
  portal,
  container,
  children,
}: MenuListPortalComponentProps): ReactElement<MenuListPortalComponentProps> => {
  if (useCanUseDom() && portal) {
    return (
      <RadixDropdownMenu.Portal container={container}>
        {children}
      </RadixDropdownMenu.Portal>
    );
  }
  return <>{children}</>;
};

const TriggerItemWrapper = styled.div({
  display: 'flex',
  gap: '4px',
  alignItems: 'center',
  svg: { width: '16px', height: '16px' },
});

const TriggerItem: FC<{
  open: boolean;
  disabled?: boolean;
  TriggerElement: ReturnType<
    typeof getSubElementType
  >['DropdownMenuTriggerElement'];
  onChangeOpen: (_open: boolean) => void;
  caret?: boolean;
  children: ReactNode;
}> = ({ open, TriggerElement, disabled, onChangeOpen, caret, children }) => {
  if (!caret) {
    return (
      <TriggerElement asChild disabled={disabled}>
        {children}
      </TriggerElement>
    );
  } else {
    return (
      <TriggerElement>
        <div
          onClick={() => onChangeOpen(!open)}
          css={{
            display: 'flex',
            gap: '4px',
            alignItems: 'center',
            svg: { width: '16px', height: '16px' },
          }}
        >
          {children} {open ? <CaretUp /> : <CaretDown />}
        </div>
      </TriggerElement>
    );
  }
};

export const MenuList: FC<MenuListProps> = ({
  children,

  root,

  trigger = <div css={{ display: 'none' }} />,
  itemTrigger,

  caret,
  open: controlledOpen,
  onChangeOpen,
  modal,
  dropdown = !root,
  portal = true,
  disabled = false,
  align = 'start',
  side = 'bottom',
  sideOffset = 0,
  container,
  styles = css({}),
  dataTestid,
}) => {
  const depth = useContext(Depth) + 1;

  const triggerRef = useRef<HTMLDivElement>(null);

  if (root && depth > 1) {
    throw new Error('Cannot use root MenuList nested in another MenuList');
  }
  if (!root && depth === 1) {
    throw new Error('Non-root MenuList must be nested in another MenuList');
  }

  const [open, setOpen] = useState(controlledOpen ?? false);

  const hideOnAnotherMenuTrigger = useCallback((e: Event) => {
    const target = e.target as HTMLElement;
    const menuContainer = triggerRef.current?.parentElement;
    if (
      menuContainer &&
      menuContainer.contains(target) &&
      !menuContainer.isEqualNode(target)
    ) {
      return;
    }
    e.preventDefault();
  }, []);

  const {
    DropdownMenuTriggerElement,
    DropdownMenuTopElement,
    DropdownMenuContentElement,
  } = getSubElementType(root);

  let triggerNode: ReactNode;

  if (root) {
    triggerNode = (
      <TriggerItem
        open={controlledOpen ?? open}
        disabled={disabled}
        TriggerElement={DropdownMenuTriggerElement}
        onChangeOpen={onChangeOpen ?? setOpen}
        caret={caret}
      >
        {trigger}
      </TriggerItem>
    );
  } else if (isElement(itemTrigger) && itemTrigger.type === TriggerMenuItem) {
    triggerNode = itemTrigger;
  } else {
    throw new Error('itemTrigger must be a TriggerMenuItem element');
  }

  return (
    <Depth.Provider value={depth}>
      <DropdownMenuTopElement
        open={controlledOpen ?? open}
        onOpenChange={onChangeOpen ?? setOpen}
        modal={modal ?? dropdown}
      >
        <div css={triggerStyles} ref={triggerRef} data-testid={dataTestid}>
          {triggerNode}
        </div>
        <DropdownMenuPortalElement portal={portal} container={container}>
          <div
            css={css([
              dropdown || undropdownifyContentStyles,
              alwaysTopContentStyles,
              hideOnPrint,
            ])}
          >
            <DropdownMenuContentElement
              css={[defaultStyles, styles, hideOnPrint]}
              align={align}
              onFocusOutside={hideOnAnotherMenuTrigger}
              onClick={(e) => e.preventDefault()}
              side={side}
              sideOffset={sideOffset}
            >
              {children}
            </DropdownMenuContentElement>
          </div>
        </DropdownMenuPortalElement>
      </DropdownMenuTopElement>
    </Depth.Provider>
  );
};
