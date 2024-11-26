import { css } from '@emotion/react';
import Form from '@rjsf/core';
import { RJSFValidationError } from '@rjsf/utils';
import validator from '@rjsf/validator-ajv8';
import 'bootstrap/dist/css/bootstrap.min.css';

export interface JSONSchemaFormProps {
  readonly schema: object;
  readonly onSubmit: (data: unknown) => void;
  readonly onError: (errors: Array<RJSFValidationError>) => void;
}

const formStyles = css({
  form: {
    display: 'flex',
    flexDirection: 'column',
    gap: '1rem',
  },
});

export const JSONSchemaForm = ({
  schema,
  onSubmit,
  onError,
}: JSONSchemaFormProps) => {
  return (
    <div css={formStyles}>
      <Form
        schema={schema}
        validator={validator}
        onSubmit={onSubmit}
        onError={onError}
      />
    </div>
  );
};
