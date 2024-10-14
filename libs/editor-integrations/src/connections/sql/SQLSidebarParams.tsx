import { Dispatch, SetStateAction, useEffect, useRef } from 'react';
import styled from '@emotion/styled';
import { OptionsList } from '@decipad/ui';
import { Parameter } from '../types';

type SqlParamsProps = {
  sqlQueryParameters: Parameter[];
  setSqlQueryParameters: Dispatch<SetStateAction<Parameter[]>>;
  sqlParameterisableVariables: Record<string, any>;
};

export const SqlParams = ({
  sqlQueryParameters,
  setSqlQueryParameters,
  sqlParameterisableVariables,
}: SqlParamsProps) => {
  const prevSqlQueryParameters = useRef(
    sqlQueryParameters.map(({ name: n }) => n)
  );
  useEffect(() => {
    const changedParams = sqlQueryParameters.filter(
      ({ name: n }) => !prevSqlQueryParameters.current.includes(n)
    );
    if (changedParams.length === 0) {
      return;
    }
    const changedParamsWithVariableName = changedParams.filter(({ name: n }) =>
      Object.keys(sqlParameterisableVariables).includes(n)
    );
    setSqlQueryParameters((params) => {
      return params.map((param) => {
        return changedParamsWithVariableName.includes(param)
          ? { ...param, variableName: param.name }
          : param;
      });
    });

    prevSqlQueryParameters.current = sqlQueryParameters.map(({ name: n }) => n);
  }, [sqlQueryParameters]);

  return (
    <ParamsContainer>
      {sqlQueryParameters.map((parameter) => (
        <ParamContainer>
          <div>{parameter.name}</div>
          <OptionsList
            name={parameter.variableName ?? undefined}
            label="Select Value"
            selections={Object.keys(sqlParameterisableVariables).map(
              (varName) => ({
                name: varName,
                id: varName,
              })
            )}
            onSelect={({ id }) => {
              setSqlQueryParameters((params) => {
                const newParams = params.map((param) => {
                  return param.name === parameter.name
                    ? { ...param, variableName: id }
                    : param;
                });
                return newParams;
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
