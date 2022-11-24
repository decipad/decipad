import { css } from '@emotion/react';
import {
  ElementAttributes,
  InlineNumberElement,
  PlateComponent,
} from '@decipad/editor-types';
import { getDefined } from '@decipad/utils';
import { brand700, CodeResult, cssVar } from '@decipad/ui';
import { useCallback, useRef, useEffect } from 'react';
import { useComputer, useEditorBubblesContext } from '@decipad/react-contexts';
import { useSelected } from 'slate-react';
import { useMergedRef } from '@decipad/ui/src/hooks/useMergedRef';

export const InlineNumber: PlateComponent = ({
  attributes,
  children,
  ...rest
}) => {
  const element = getDefined(rest?.element as InlineNumberElement);
  const blockId = element.id;

  const numberRef = useRef<HTMLSpanElement>(null);
  const portalRef = useRef<HTMLSpanElement>(null);
  const elementRef = (attributes as ElementAttributes).ref;

  const { setPortal, openEditor, editing } = useEditorBubblesContext();

  const calcId = element.blockId || '';
  const result = useComputer().getBlockIdResult$.use(calcId);

  const isSelected = useSelected();
  const isEditing = element.id === editing?.numberId;

  const editSource = useCallback(() => {
    if (isEditing) return;

    openEditor({
      codeLineId: calcId,
      numberId: element.id,
    });
  }, [isEditing, openEditor, element.id, calcId]);

  useEffect(() => {
    if (!isEditing) return;

    if (portalRef.current) {
      const number = numberRef.current || { offsetTop: 0, offsetHeight: 0 };

      setPortal({
        element: portalRef.current,
        offsetY: number.offsetTop + number.offsetHeight,
      });
    }
  }, [isEditing, setPortal, portalRef]);

  return (
    <>
      <span
        {...attributes}
        id={blockId}
        data-highlight-changes
        css={css(containerStyle, [
          isEditing && { cursor: 'pointer' },
          isSelected && selectedStyle,
        ])}
        onClick={editSource}
        data-testid="inline-number-element"
        ref={useMergedRef(numberRef, elementRef)}
      >
        {result?.result ? (
          <span contentEditable={false}>
            <CodeResult {...result.result} />
          </span>
        ) : (
          '...'
        )}
        {children}
      </span>
      <span
        ref={portalRef}
        css={{ display: isEditing ? undefined : 'none' }}
        contentEditable={true}
      />
    </>
  );
};

const containerStyle = css({
  borderRadius: '9px',
  color: brand700.rgb,
  paddingLeft: '6px',
  paddingRight: '6px',
});

const selectedStyle = css({
  backgroundColor: `${cssVar('highlightColor')}`,
});
