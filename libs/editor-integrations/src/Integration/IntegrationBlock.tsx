import { DraggableBlock } from '@decipad/editor-components';
import {
  ELEMENT_INTEGRATION,
  ImportElementSourcePretty,
  IntegrationTypes,
  PlateComponent,
} from '@decipad/editor-types';
import { assertElementType } from '@decipad/editor-utils';
import { useComputer, useConnectionStore } from '@decipad/react-contexts';
import {
  CodeError,
  CodeResult,
  StructuredInputLines,
  cssVar,
  p12Bold,
  p12Medium,
  p13Regular,
  p14Regular,
  setCssVar,
} from '@decipad/ui';
import { css } from '@emotion/react';
import { Archive, Bolt, Hide, Refresh, Show } from 'libs/ui/src/icons';
import {
  ReactNode,
  createContext,
  useContext,
  useMemo,
  useRef,
  useState,
} from 'react';
import { Subject } from 'rxjs';
import { CodeIntegration } from './CodeIntegration';

function getIntegrationComponent(
  id: string,
  varName: string,
  blockOptions: IntegrationTypes.IntegrationBlock['integrationType']
): ReactNode {
  switch (blockOptions.type) {
    case 'codeconnection':
      return (
        <CodeIntegration
          id={id}
          varName={varName}
          blockOptions={blockOptions}
        />
      );
    default:
      return null;
  }
}

type ContextActions = 'refresh';
const IntegrationBlockContext = createContext<
  Subject<ContextActions> | undefined
>(undefined);

export const useIntegrationContext = () => useContext(IntegrationBlockContext);

export const IntegrationBlock: PlateComponent = ({
  attributes,
  element,
  children,
}) => {
  assertElementType(element, ELEMENT_INTEGRATION);

  const observable = useRef(new Subject<ContextActions>());

  const specificIntegration = useMemo(
    () =>
      getIntegrationComponent(
        element.id,
        element.children[0].text,
        element.integrationType
      ),
    [element.children, element.id, element.integrationType]
  );

  const computer = useComputer();
  const blockResult = computer.getBlockIdResult$.use(element.id);
  const { changeOpen } = useConnectionStore.getState();

  const [showData, setShowData] = useState(false);
  const editableRef = useRef(null);

  //
  // because otherwise slate puts a MASSIVE
  // CARET | onClick
  //
  const refocusAfterClick = () => {
    if (editableRef.current) {
      editableRef.current.focus();
    }
  };

  const resultType = blockResult?.result?.type;
  const err = resultType?.errorCause;

  const errCause =
    err?.errType === 'duplicated-name'
      ? 'This variable already exists'
      : 'An error has occured';

  return (
    <IntegrationBlockContext.Provider value={observable.current}>
      <DraggableBlock
        {...attributes}
        element={element}
        blockKind="structured"
        isCentered={true}
      >
        <StructuredInputLines>
          <div css={mainStyles}>
            <div css={nameBubble}>
              <Archive />
              <span
                css={p14Regular}
                ref={editableRef}
                tabIndex={0}
                spellCheck={false}
              >
                {children}
              </span>
            </div>
            <div css={liveBubble} contentEditable={false}>
              <div>
                <>{err ? <CodeError message={errCause} /> : <Bolt />}</>
                <span css={p12Bold}>Live</span>
              </div>
              <span css={p13Regular}>
                {ImportElementSourcePretty[element.integrationType.type]}
              </span>
            </div>
            <div contentEditable={false}>{specificIntegration}</div>
            <div contentEditable={false} css={controlStyles}>
              <div
                onClick={() => {
                  // fix me
                  changeOpen(true);
                  refocusAfterClick();
                }}
              >
                <span>View source</span>
              </div>
              <div css={controlIconStyles}>
                <figure
                  role="button"
                  onClick={() => {
                    observable.current.next('refresh');
                    refocusAfterClick();
                  }}
                >
                  <Refresh />
                </figure>
                <figure
                  role="button"
                  onClick={() => {
                    setShowData(!showData);
                    refocusAfterClick();
                  }}
                >
                  {showData ? <Hide /> : <Show />}
                </figure>
              </div>
            </div>
          </div>
          <div contentEditable={false} css={codeResultStyles}>
            {showData && blockResult?.result && (
              <CodeResult
                value={blockResult?.result?.value}
                type={blockResult?.result?.type}
              />
            )}
          </div>
        </StructuredInputLines>
      </DraggableBlock>
    </IntegrationBlockContext.Provider>
  );
};

const mainStyles = css({
  width: '100%',
  padding: '4px 8px',
  display: 'flex',
  alignItems: 'stretch',
  gap: '8px',

  '& div': {
    display: 'flex',
    alignItems: 'center',
  },
});

const nameBubble = css({
  padding: '4px 8px',
  borderRadius: '8px',
  gap: '4px',
  backgroundColor: cssVar('liveDataBackgroundColor'),
  '& svg': {
    width: '16px',
    height: '16px',
  },
});

const liveBubble = css({
  backgroundColor: cssVar('iconBackgroundColor'),
  padding: '4px 8px',
  borderRadius: '8px',
  gap: '4px',
  '& div': {
    padding: '0px 2px',
    gap: '2px',
    borderRadius: '4px',
    backgroundColor: cssVar('liveDataBackgroundColor'),
  },
  '& svg': {
    ...setCssVar('currentTextColor', cssVar('liveDataIconDarkStrokeColor')),
    ...setCssVar('iconBackgroundColor', cssVar('liveDataWeakBackgroundColor')),
    width: '10px',
    height: '10px',
  },
});

const codeResultStyles = css({
  display: 'flex',
});

const controlStyles = css(p12Medium, {
  // Shifts whole div to the right.
  marginLeft: 'auto',
  display: 'flex',
  cursor: 'pointer',
  gap: '4px',
  color: cssVar('normalTextColor'),
  '& div': {
    borderRadius: '6px',
    border: `1px solid ${cssVar('borderHighlightColor')}`,
    backgroundColor: cssVar('highlightColor'),
  },
  '& div:first-of-type': {
    padding: '4px 8px',
  },
});

const controlIconStyles = css({
  '& figure:first-of-type': {
    borderRight: `1px solid ${cssVar('borderHighlightColor')}`,
  },
  '& figure:last-of-type': {
    borderLeft: `1px solid ${cssVar('borderHighlightColor')}`,
  },
  '& svg': {
    margin: '4px',
    width: '16px',
    height: '16px',
  },
});
