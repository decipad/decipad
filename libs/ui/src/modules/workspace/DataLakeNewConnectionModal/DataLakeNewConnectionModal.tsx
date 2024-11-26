import { FC, useCallback, useState } from 'react';
import { Remark } from 'react-remark';
import { css } from '@emotion/react';
import { z } from 'zod';
import { useToast } from '@decipad/toast';
import type { DataLakePossibleDataConnection } from '../DataLakeModal/ActiveDataLake';
import { Modal } from '../../../shared/molecules/Modal/Modal';
import { JSONSchemaForm } from '../../../shared/organisms/JSONSchemaForm/JSONSchemaForm';
import { Button } from '../../../shared/atoms/Button/Button';
import { cssVar } from '../../../primitives';
import { once } from '@decipad/utils';

export interface NewDataLakeConnectionProps {
  connection: DataLakePossibleDataConnection;
  closeAction: () => void;
  createNewConnectionAction: (
    connection: DataLakePossibleDataConnection['sourceType'],
    config: unknown
  ) => Promise<void>;
}

const getFormDataParser = once(() =>
  z.object({ formData: z.record(z.string(), z.any()) })
);

const getFormData = (data: unknown): object =>
  getFormDataParser().parse(data).formData;

const errorStyles = css({
  marginTop: '1rem',
  backgroundColor: cssVar('stateDangerBackground'),
  color: cssVar('stateDangerText'),
  padding: '1rem',
  borderRadius: '0.5rem',
});

export const DataLakeNewConnectionModal: FC<NewDataLakeConnectionProps> = ({
  connection,
  closeAction,
  createNewConnectionAction,
}) => {
  console.log('DataLakeNewConnectionModal', connection);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [formData, setFormData] = useState<object | undefined>(undefined);
  const toast = useToast();
  return (
    <Modal
      title={`Create new ${connection.displayName} connection`}
      defaultOpen={true}
      onClose={closeAction}
    >
      <Remark>{connection.configInstructionsMarkdown}</Remark>
      {error && <p css={errorStyles}>{error}</p>}
      <JSONSchemaForm
        schema={connection.configSchema}
        initialData={formData}
        onError={useCallback(
          (errors) => {
            for (const err of errors) {
              toast.error(err.message ?? 'Unknown error');
            }
            setError(errors[0].message ?? 'Unknown error');
          },
          [toast]
        )}
        onSubmit={useCallback(
          async (data) => {
            setError(null);
            setIsSubmitting(true);
            const newFormData = getFormData(data);
            setFormData(newFormData);
            try {
              return await createNewConnectionAction(
                connection.sourceType,
                newFormData
              );
            } catch (err) {
              toast.error((err as Error).message ?? 'Unknown error');
              setError((err as Error).message ?? 'Unknown error');
            } finally {
              setIsSubmitting(false);
            }
          },
          [connection.sourceType, createNewConnectionAction, toast]
        )}
      >
        <Button disabled={isSubmitting} submit>
          Create {connection.displayName} connection
        </Button>
      </JSONSchemaForm>
    </Modal>
  );
};
