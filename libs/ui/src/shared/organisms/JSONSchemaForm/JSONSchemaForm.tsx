import Form from '@rjsf/core';
import { RJSFValidationError } from '@rjsf/utils';
import validator from '@rjsf/validator-ajv8';

export interface JSONSchemaFormProps {
  readonly schema: object;
  readonly onSubmit: (data: unknown) => void;
  readonly onError: (errors: Array<RJSFValidationError>) => void;
}

export const JSONSchemaForm = ({
  schema,
  onSubmit,
  onError,
}: JSONSchemaFormProps) => {
  return (
    <Form
      schema={schema}
      validator={validator}
      onSubmit={onSubmit}
      onError={onError}
    />
  );
};
