/* eslint decipad/css-prop-named-variable: 0 */
import { ComponentProps, useCallback } from 'react';
import { redirect } from 'react-router-dom';
import { ClosableModalHeader, Modal } from '../../molecules';

type ClosableModalProps = ComponentProps<typeof Modal> &
  (
    | ({ title: string } & ComponentProps<typeof ClosableModalHeader>)
    | ({ noHeader: true } & Pick<
        ComponentProps<typeof ClosableModalHeader>,
        'closeAction'
      >)
  );

export const ClosableModal = ({
  children,
  closeAction,
  testId,
  ...props
}: ClosableModalProps): ReturnType<React.FC> => {
  const handleClose = useCallback(() => {
    if (typeof closeAction === 'string') {
      redirect(closeAction);
    } else {
      closeAction();
    }
  }, [closeAction]);

  const header =
    'title' in props ? (
      <ClosableModalHeader {...props} closeAction={handleClose} />
    ) : null;

  return (
    <Modal closeAction={handleClose} testId={testId}>
      <div css={{ display: 'grid', rowGap: '12px' }}>
        {header}
        {children}
      </div>
    </Modal>
  );
};
