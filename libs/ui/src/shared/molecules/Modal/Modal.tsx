/* eslint decipad/css-prop-named-variable: 0 */
import { ReactNode, useCallback, useState } from 'react';

import * as Dialog from '@radix-ui/react-dialog';
import * as Styled from './styles';
import { Close } from 'libs/ui/src/icons';

type ModalProps = {
  readonly children: ReactNode;
  readonly trigger?: ReactNode;
  readonly title?: string;
  readonly defaultOpen?: boolean;
  readonly testId?: string;
  readonly size?: keyof typeof Styled.sizes;
  readonly onClose?: () => void;
};

export const Modal = ({
  children,
  testId,
  trigger,
  title,
  defaultOpen = true,
  size = 'md',
  onClose,
}: ModalProps): ReturnType<React.FC> => {
  const [isOpen, setIsOpen] = useState(defaultOpen);

  const handleOpenChange = useCallback(
    (open: boolean) => {
      if (onClose && !open) {
        onClose();
      }
      setIsOpen(open);
    },
    [onClose]
  );

  return (
    <Dialog.Root open={isOpen} onOpenChange={handleOpenChange}>
      {trigger && <Dialog.Trigger asChild>{trigger}</Dialog.Trigger>}
      {isOpen && (
        <Dialog.Portal forceMount data-testid={testId}>
          <Dialog.Overlay asChild>
            <Styled.ModalOverlay
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            />
          </Dialog.Overlay>
          <Dialog.Content asChild>
            <Styled.ModalWrapper size={size}>
              <Styled.ModalContent
                initial={{ y: 120, opacity: 0, scale: 0.9 }}
                animate={{ y: 0, opacity: 1, scale: 1 }}
                exit={{ y: -40, opacity: 0, scale: 0.9 }}
              >
                {title && (
                  <Styled.ModalHeader>
                    <Styled.ModalTitle>{title}</Styled.ModalTitle>
                    <Dialog.Close asChild>
                      <Styled.ModalCloseButton>
                        <Close />
                      </Styled.ModalCloseButton>
                    </Dialog.Close>
                  </Styled.ModalHeader>
                )}
                {children}
              </Styled.ModalContent>
            </Styled.ModalWrapper>
          </Dialog.Content>
        </Dialog.Portal>
      )}
    </Dialog.Root>
  );
};

export const DialogContent: React.ForwardRefRenderFunction<
  HTMLDivElement,
  ModalProps
> = (
  {
    children,
    testId,
    trigger,
    title,
    defaultOpen = true,
    size = 'md',
    onClose,
  },
  forwardedRef
) => {
  return (
    <Dialog.Portal data-testid={testId}>
      <Dialog.Overlay asChild>
        <Styled.ModalOverlay
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        />
      </Dialog.Overlay>
      <Dialog.Content asChild ref={forwardedRef}>
        <Styled.ModalWrapper size={size}>
          <Styled.ModalContent
            initial={{ y: 120, opacity: 0, scale: 0.9 }}
            animate={{ y: 0, opacity: 1, scale: 1 }}
            exit={{ y: -40, opacity: 0, scale: 0.9 }}
          >
            {title && (
              <Styled.ModalHeader>
                <Styled.ModalTitle>{title}</Styled.ModalTitle>
                <Dialog.Close asChild>
                  <Styled.ModalCloseButton>
                    <Close />
                  </Styled.ModalCloseButton>
                </Dialog.Close>
              </Styled.ModalHeader>
            )}
            {children}
          </Styled.ModalContent>
        </Styled.ModalWrapper>
      </Dialog.Content>
    </Dialog.Portal>
  );
};
