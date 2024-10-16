import { FC } from 'react';
import styled from '@emotion/styled';
import { OptionsList } from '@decipad/ui';
import { ConnectionProps } from '../types';
import { assertInstanceOf } from '@decipad/utils';
import { SQLRunner } from '../../runners';

export const SqlParams: FC<
  Pick<
    ConnectionProps,
    | 'runner'
    | 'sqlQueryParameters'
    | 'setSqlQueryParameters'
    | 'sqlParameterisableVariables'
  >
> = ({
  runner,
  sqlQueryParameters,
  setSqlQueryParameters,
  sqlParameterisableVariables,
}) => {
  assertInstanceOf(runner, SQLRunner);
  return (
    <ParamsContainer>
      {Object.entries(sqlQueryParameters).map(([sqlParamName, blockId]) => (
        <ParamContainer key={blockId}>
          <ParamName>{sqlParamName}</ParamName>
          <OptionsList
            name={
              Object.entries(sqlParameterisableVariables).find(
                ([_, v]) => v?.blockId === blockId
              )?.[0] ?? undefined
            }
            label="Select Value"
            selections={Object.entries(sqlParameterisableVariables).map(
              ([varName, { blockId }]) => ({ id: blockId, name: varName })
            )}
            onSelect={({ id }) => {
              const newSqlQueryParameters = structuredClone(sqlQueryParameters);
              newSqlQueryParameters[sqlParamName] = id;

              setSqlQueryParameters(newSqlQueryParameters);
              runner.setOptions({
                runner: {
                  parameters: Object.fromEntries(
                    Object.entries(newSqlQueryParameters).filter(
                      (entry): entry is [string, string] => entry[1] != null
                    )
                  ),
                },
              });
            }}
          ></OptionsList>
        </ParamContainer>
      ))}
    </ParamsContainer>
  );
};

const ParamsContainer = styled.div({
  width: '100%',
  marginTop: '20px',
});

const ParamContainer = styled.div({
  display: 'grid',
  gridTemplateColumns: '1fr 2fr',
  gap: '8px',
  marginBlock: '8px',
});

const ParamName = styled.div({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'end',
});
