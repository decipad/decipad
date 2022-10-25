import { css } from '@emotion/react';
import { InlineNumberElement, PlateComponent } from '@decipad/editor-types';
import { getDefined } from '@decipad/utils';
import { brand700, CodeResult, cssVar } from '@decipad/ui';
import { useComputer } from '@decipad/react-contexts';
import { useSelected } from 'slate-react';
import { useDelayedTrue, useDelayedValue } from '@decipad/react-utils';

export const InlineNumber: PlateComponent = ({
  attributes,
  children,
  ...rest
}) => {
  const element = getDefined(rest?.element as InlineNumberElement);
  const blockId = element.id;

  const isSelected = useSelected();

  const debouncedResult = useDebouncedResult(blockId);

  return (
    <>
      <span
        data-highlight-changes
        {...attributes}
        id={blockId}
        css={css(containerStyle, [isSelected && selectedStyle])}
        data-testid="inline-number-element"
      >
        <span contentEditable={false}>{debouncedResult}</span>
        {children}
      </span>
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

function useDebouncedResult(blockId: string) {
  const { result, error } = useComputer().getBlockIdResultOrError$.use(blockId);
  /**
   * If we *just* mounted, a missing-block error probably means the computer
   * is still working on the first result
   * */
  const wasRecentlyMounted = useDelayedTrue(true);
  const renderedResult = (() => {
    switch (error) {
      case 'missing-block': {
        return wasRecentlyMounted ? null : 'missing block omg';
      }
      case 'syntax-error': {
        return 'syntax error omg';
      }
      case undefined: {
        return <CodeResult {...result} />;
      }
    }
  })();

  return useDelayedValue(renderedResult, error != null);
}
