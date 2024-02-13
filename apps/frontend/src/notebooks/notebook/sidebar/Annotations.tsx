import { AnnotationsContext } from '@decipad/react-contexts';
import { css } from '@emotion/react';
import { useContext } from 'react';

const Scenarios = () => {
  return (
    <div>
      <button>New Scenario</button>
    </div>
  );
};

const containerStyles = css({
  width: '100%',
  position: 'relative',
});

const Annotations = () => {
  const ctx = useContext(AnnotationsContext);

  return (
    <div css={containerStyles} id="annotations-container">
      <Scenarios></Scenarios>
      {/* Annotations are rendered by DraggableBlock, and they get their data from a provider in Notebook */}
      {(!ctx || ctx.annotations.length === 0) && (
        <div
          css={css`
            padding: 16px;
            text-align: center;
          `}
        >
          This document doesn't have any comments or suggestions yet.
        </div>
      )}
    </div>
  );
};

export default Annotations;
