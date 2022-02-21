import { FC } from 'react';
import { css } from '@emotion/react';
import { code, cssVar, grey200 } from '../../primitives';
import { PlotParams, PlotResult, PlotResultProps } from '..';

const plotBlockStyles = css(code, {
  border: `1px solid ${grey200.rgb}`,
  borderRadius: '12px',
  overflow: 'hidden',
  margin: '16px 0',
});

const plotStyles = css({
  backgroundColor: cssVar('highlightColor'),
  display: 'grid',
  padding: '8px',
});

const errorStyles = css({
  color: '#f55',
});

type StringSetter = (str: string) => void;

interface PlotBlockProps {
  readOnly: boolean;
  errorMessage?: string;
  sourceVarName: string;
  sourceVarNameOptions: string[];
  columnNameOptions: string[];
  setSourceVarName: StringSetter;
  xColumnName: string;
  setXColumnName: StringSetter;
  yColumnName: string;
  setYColumnName: StringSetter;
  result?: PlotResultProps;
}

export const PlotBlock = ({
  readOnly,
  errorMessage,
  sourceVarName,
  sourceVarNameOptions,
  columnNameOptions,
  setSourceVarName,
  xColumnName,
  setXColumnName,
  yColumnName,
  setYColumnName,
  result,
}: PlotBlockProps): ReturnType<FC> => {
  return (
    <div>
      <section css={plotBlockStyles}>
        <PlotParams
          sourceVarName={sourceVarName}
          columnNameOptions={columnNameOptions}
          sourceVarNameOptions={sourceVarNameOptions}
          setSourceVarName={setSourceVarName}
          xColumnName={xColumnName}
          setXColumnName={setXColumnName}
          yColumnName={yColumnName}
          setYColumnName={setYColumnName}
          readOnly={readOnly}
        />
        {errorMessage && <p css={errorStyles}>{errorMessage}</p>}
        <output css={plotStyles} contentEditable={false}>
          {result && <PlotResult {...result} />}
        </output>
      </section>
    </div>
  );
};
