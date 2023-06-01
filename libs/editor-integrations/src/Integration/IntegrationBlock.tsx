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
  AnimatedIcon,
  CodeResult,
  LiveCode,
  cssVar,
  p12Medium,
} from '@decipad/ui';
import { css } from '@emotion/react';
import { Hide, Refresh, Show } from 'libs/ui/src/icons';
import { integrationBlockStyles } from 'libs/ui/src/styles/editor-layout';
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
  const [animated, setAnimated] = useState(false);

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
        <div css={integrationBlockStyles}>
          <div css={css({ display: 'flex', alignItems: 'center' })}>
            <LiveCode
              error={err && new Error(errCause)}
              text={ImportElementSourcePretty[element.integrationType.type]}
            >
              {children}
            </LiveCode>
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
                    setAnimated(true);
                    setTimeout(() => {
                      setAnimated(false);
                    }, 1000);
                    observable.current.next('refresh');
                    refocusAfterClick();
                  }}
                >
                  <AnimatedIcon icon={<Refresh />} animated={animated} />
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
        </div>
      </DraggableBlock>
    </IntegrationBlockContext.Provider>
  );
};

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
  display: 'flex',
  '& figure:last-of-type': {
    borderLeft: `1px solid ${cssVar('borderHighlightColor')}`,
  },
  '& svg': {
    margin: '4px',
    width: '16px',
    height: '16px',
  },
});
