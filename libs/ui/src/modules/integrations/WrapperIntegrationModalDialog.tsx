/* eslint decipad/css-prop-named-variable: 0 */
import { css } from '@emotion/react';
import { Dispatch, FC, ReactNode, SetStateAction, useState } from 'react';
import { Close } from '../../icons';
import { cssVar, p15Medium, p16Medium } from '../../primitives';
import { Button } from '../../shared';
import { S } from './styles';

// TODO DRY this urgently!, copied form editor-integrations/src/connections/types.ts
export type Parameter = {
  name: string;
  type: 'date' | 'string' | 'number' | 'boolean' | undefined;
  variableName: string | undefined;
};

type IntegrationModalProps = Readonly<{
  children: ReactNode;

  // To be displayed at the top of the modal.
  title: string;

  // Control buttons.
  onBack: () => void;
  onContinue: () => void;

  // Close the panel.
  onClose: () => void;

  // Display above the run and back button to show some extra information.
  infoPanel: ReactNode;

  sqlProps?: {
    sqlQueryParameters: Parameter[];
    setSqlQueryParameters: Dispatch<SetStateAction<Parameter[]>>;
    sqlParameterisableVariables: Record<string, any>;
  };

  mode: 'edit' | 'create';
}>;

export const WrapperIntegrationModalDialog: FC<IntegrationModalProps> = ({
  title,
  onContinue,
  onBack,
  onClose,
  children,
  infoPanel,
  mode,
  sqlProps,
}) => {
  return (
    <S.IntegrationWrapper data-testId="integration-wrapper">
      <div css={titleWrapperStyles}>
        <div css={titleStyles}>{title}</div>

        <S.CloseIconWrapper>
          <div role="button" onClick={onClose}>
            <Close />
          </div>
        </S.CloseIconWrapper>
      </div>
      <div css={allChildrenStyles}>{children}</div>
      {sqlProps && (
        <div css={paramsContainerStyles}>
          {sqlProps.sqlQueryParameters.map((parameter) => {
            return (
              <div css={paramContainerStyles}>
                <h2>{parameter.name}</h2>
                <select
                  value={
                    Object.keys(sqlProps.sqlParameterisableVariables).includes(
                      parameter.variableName as string
                    )
                      ? parameter.variableName
                      : undefined
                  }
                  onChange={(e) => {
                    sqlProps.setSqlQueryParameters((params) => {
                      const newParams = params.map((param) => {
                        return param.name === parameter.name
                          ? { ...param, variableName: e.target.value }
                          : param;
                      });
                      console.log('params', params, newParams);
                      return newParams;
                    });
                  }}
                >
                  <option></option>
                  {Object.keys(sqlProps.sqlParameterisableVariables).map(
                    (varName) => {
                      return <option value={varName}>{varName}</option>;
                    }
                  )}
                </select>
              </div>
            );
          })}
        </div>
      )}
      <section>{infoPanel}</section>
      <div css={bottomBarStyles}>
        {mode === 'create' ? (
          <>
            <div css={continueButtonWrapperStyles}>
              <Button
                type="primary"
                disabled={false /* TODO */}
                onClick={onContinue}
                testId="integration-modal-continue"
              >
                Continue
              </Button>
            </div>
            <div css={buttonWrapperStyles}>
              <Button type="tertiaryAlt" onClick={onBack}>
                Back
              </Button>
            </div>
          </>
        ) : (
          <div css={continueButtonWrapperStyles}>
            <Button
              type="primary"
              disabled={false /* TODO */}
              onClick={onContinue}
              testId="integration-modal-continue"
            >
              Save
            </Button>
          </div>
        )}
      </div>
    </S.IntegrationWrapper>
  );
};

const buttonWrapperStyles = css({
  button: {
    height: '32px',
  },
});

const titleWrapperStyles = css(p15Medium, {
  color: cssVar('textDefault'),
  height: '30px',

  width: '100%',
  display: 'flex',
  justifyContent: 'center',
  alignItems: 'end',
});

const titleStyles = css([
  p16Medium,
  {
    color: cssVar('textHeavy'),
    lineHeight: '30px',
    flexShrink: 0,
    paddingLeft: '5px',
    paddingRight: '15px',
  },
]);

const childrenStyles = css({
  width: '100%',
  display: 'flex',
  flexDirection: 'column',
});

const mapChildrenStyles = css({
  overflow: 'auto',
});

export const dividerStyles = css({
  width: '100%',
  border: `1px solid ${cssVar('backgroundDefault')}`,
  borderRadius: '4px',
});

const bottomBarStyles = css({
  width: '100%',
  justifyContent: 'flex-start',
  alignItems: 'center',
  marginTop: 'auto',
  display: 'flex',
  gap: '8px',
});

const connectStyles = css({
  display: 'flex',
  gap: '20px',
});

const allChildrenStyles = css(childrenStyles, mapChildrenStyles);

const continueButtonWrapperStyles = css(connectStyles, buttonWrapperStyles);

const paramsContainerStyles = css({
  width: '100%',
});
const paramContainerStyles = css({
  display: 'flex',
  flexDirection: 'row',
  justifyContent: 'space-between',
});
