import { css } from '@emotion/react';
import {
  Children,
  ComponentProps,
  FC,
  PropsWithChildren,
  ReactNode,
  useMemo,
} from 'react';
import { SerializedType } from '@decipad/computer';
import { noop } from 'lodash';
import { AddNew } from '../../atoms';
import { Ellipsis, Virus } from '../../icons';
import { blockAlignment } from '../../styles';
import {
  offBlack,
  cssVar,
  grey300,
  grey700,
  setCssVar,
  transparency,
  white,
} from '../../primitives';
import { VariableEditorMenu } from '..';
import { AvailableSwatchColor, baseSwatches, getTypeIcon } from '../../utils';
import { BooleanEditor } from './BooleanEditor';
import { DateEditor } from './DateEditor';

type WidgetSize = 'small' | 'medium' | 'large';

const leftBarSize = 6;

const spacingStyles = css({
  display: 'flex',
  justifyContent: 'center',
  margin: `${blockAlignment.interactive.paddingTop} 0`,
});

const getSize = (size: WidgetSize) => {
  if (size === 'small') return '25%';
  if (size === 'medium') return '50%';
  if (size === 'large') return '100%';
  return '';
};

const wrapperStyles = (color: string, size: WidgetSize) =>
  css({
    // Because `borderImage` with a linear gradient and `borderRadius` cannot
    // work together, we mimic a border by setting a linear gradient in the
    // background and clipping the content box.
    border: '1px solid transparent',
    borderRadius: '8px',
    backgroundImage: `linear-gradient(${cssVar('backgroundColor')}, ${cssVar(
      'backgroundColor'
    )}), linear-gradient(to right, ${color} 0%, ${grey300.rgb} 18.71%)`,
    backgroundOrigin: 'border-box',
    backgroundClip: 'content-box, border-box',

    // Last shadow is the left side color bar.
    boxShadow: `0px 2px 20px ${transparency(grey700, 0.04).rgba},
     0px 2px 8px ${transparency(offBlack, 0.02).rgba},
     -${leftBarSize}px 0px ${color}`,
    marginLeft: `${leftBarSize}px`,

    minWidth: '175px',
    width: getSize(size),
  });

const widgetWrapperStyles = css({
  alignItems: 'center',
  display: 'grid',
  gap: '4px',
  padding: '8px',
});

const headerWrapperStyles = css({
  display: 'inline-flex',
  gridAutoColumns: 'auto',
  overflow: 'hidden',
  minWidth: 0,
  gap: '4px',
});

const iconWrapperStyles = css(
  setCssVar('currentTextColor', cssVar('weakTextColor')),
  {
    display: 'grid',
    height: '20px',
    width: '20px',
    flexShrink: 0,
  }
);

const buttonWrapperStyles = css({
  padding: '2px',
  flexShrink: 0,
  ':hover': {
    backgroundColor: cssVar('highlightColor'),
    borderRadius: '50%',
  },
});

const addNewWrapperStyles = css({
  display: 'flex',
  justifyContent: 'center',
  marginLeft: '12px',
});

const variableNameStyles = css({
  alignSelf: 'start',
  flexGrow: 2,
  minWidth: 0,
  position: 'relative',

  '::after': {
    display: 'block',
    height: '100%',
    width: '24px',
    content: '""',
    right: 0,
    top: 0,
    position: 'absolute',
    pointerEvents: 'none',
    background: `linear-gradient(
      90deg,
      ${transparency(white, 0).rgba},
      ${cssVar('backgroundColor')}
    )`,
  },
});

interface EditorComponentProps {
  children: ReactNode;
  type?: SerializedType;
  value?: string;
  onChangeValue?: (
    value: string | undefined // only booleans for now
  ) => void;
}

const editorComponents: Record<string, FC<EditorComponentProps>> = {
  boolean: BooleanEditor,
  date: DateEditor,
};

const DefaultEditor: FC<PropsWithChildren> = ({ children }) => <>{children}</>;

interface VariableEditorProps
  extends Pick<ComponentProps<typeof AddNew>, 'onAdd'>,
    Omit<ComponentProps<typeof VariableEditorMenu>, 'trigger'> {
  children?: ReactNode;
  color?: AvailableSwatchColor;
  readOnly?: boolean;
  type?: SerializedType;
  onChangeType?: (type: SerializedType | undefined) => void;
  value?: string;
  onChangeValue?: (
    value: string | undefined // only booleans for now
  ) => void;
  size?: WidgetSize;
  onChangeSize?: (arg0: WidgetSize) => void;
}

export const VariableEditor = ({
  children,
  onAdd,
  readOnly = false,
  color = 'Sulu',
  type,
  onChangeType = noop,
  value,
  onChangeValue = noop,
  onChangeSize = noop,
  size = 'large',
  ...menuProps
}: VariableEditorProps): ReturnType<FC> => {
  const childrenArray = Children.toArray(children);
  const Icon = useMemo(() => (type && getTypeIcon(type)) ?? Virus, [type]);
  const EditorComponent = useMemo(
    () => (type && editorComponents[type?.kind]) ?? DefaultEditor,
    [type]
  );

  return (
    <div css={spacingStyles}>
      <div css={wrapperStyles(baseSwatches[color].rgb, size)}>
        <div css={widgetWrapperStyles}>
          <div css={headerWrapperStyles}>
            <>
              <div css={variableNameStyles}>{childrenArray[0]}</div>
              {!readOnly && (
                <span contentEditable={false} css={iconWrapperStyles}>
                  <Icon />
                </span>
              )}
              <div contentEditable={false} css={iconWrapperStyles}>
                {!readOnly && (
                  // TS can't tell which variant of the union type that composes VariableEditorMenu
                  // is being used at any given moment but we're using these type definitions on
                  // VariableEditor's typings, so we know things will be ok in the end, we just need
                  // TS to shut up.
                  <VariableEditorMenu
                    {...(menuProps as ComponentProps<
                      typeof VariableEditorMenu
                    >)}
                    trigger={
                      <button css={buttonWrapperStyles}>
                        <Ellipsis />
                      </button>
                    }
                    type={type}
                    onChangeType={onChangeType}
                    size={size}
                    onChangeSize={onChangeSize}
                  />
                )}
              </div>
            </>
          </div>
          <EditorComponent
            type={type}
            value={value}
            onChangeValue={onChangeValue}
          >
            {childrenArray.slice(1)}
          </EditorComponent>
        </div>
      </div>
      <div css={addNewWrapperStyles} contentEditable={false}>
        {!readOnly && <AddNew onAdd={onAdd}></AddNew>}
      </div>
    </div>
  );
};
