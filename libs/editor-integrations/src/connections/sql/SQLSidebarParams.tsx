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
      {Object.entries(sqlQueryParameters)
        .filter((entry): entry is [string, string] => entry[1] != null)
        .map(([sqlParamName, blockId]) => (
          <ParamContainer>
            <div>{sqlParamName}</div>
            <OptionsList
              name={
                Object.entries(sqlParameterisableVariables).find(
                  ([_, v]) => v?.blockId === blockId
                )?.[0] ?? 'Unknown'
              }
              label="Select Value"
              selections={Object.entries(sqlParameterisableVariables).map(
                ([varName, { blockId }]) => ({ id: blockId, name: varName })
              )}
              onSelect={({ id }) => {
                const newSqlQueryParameters =
                  structuredClone(sqlQueryParameters);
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
  display: 'flex',
  flexDirection: 'row',
  justifyContent: 'space-between',
  alignItems: 'center',
  gap: '8px',
});

