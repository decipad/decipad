import styled from '@emotion/styled';
import { TableSmall } from 'libs/ui/src/icons';
import { cssVar } from 'libs/ui/src/primitives';
import { HStack, Stack, type StackProps } from 'libs/ui/src/shared';
import { getIconComponentForType, Kind } from 'libs/ui/src/utils/icons';

type DataItemProps = {
  icon?: React.ReactNode;
  heading: string | React.ReactNode;
  description: string | React.ReactNode;
  children?: string | React.ReactNode;
  actions?: React.ReactNode;
} & StackProps;

export const DataItem = ({
  icon = <TableSmall width={16} height={16} />,
  heading,
  description,
  children,
  actions,
  ...props
}: DataItemProps) => {
  return (
    <DataItemWrapper role="button" tabIndex={0} p={16} gap={16} {...props}>
      {icon && <IconWrapper>{icon}</IconWrapper>}

      <Stack
        gap={0}
        flexGrow={1}
        align="flex-start"
        justify="center"
        overflow="hidden"
      >
        <HStack gap={8} align="baseline">
          <Heading>{heading}</Heading>
          {description && <Description>{description}</Description>}
        </HStack>

        {children && <ColumnsWrapper>{children}</ColumnsWrapper>}
      </Stack>

      {actions && <ActionsWrapper>{actions}</ActionsWrapper>}
    </DataItemWrapper>
  );
};

export const ColumnSubdued = ({
  type,
  children,
}: {
  type: Kind;
  children: React.ReactNode;
}) => {
  const Icon = getIconComponentForType(type);
  return (
    <HStack justify="center" align="center" gap={2}>
      <ColumnIconWrapper>{<Icon width={16} height={16} />}</ColumnIconWrapper>
      <ColumnText>{children}</ColumnText>
    </HStack>
  );
};

const DataItemWrapper = styled(HStack)<
  React.ButtonHTMLAttributes<HTMLButtonElement>
>({
  width: '100%',
  border: `1px solid ${cssVar('borderSubdued')}`,
  borderRadius: 12,
  background: cssVar('backgroundMain'),
  overflow: 'hidden',

  ':hover': {
    backgroundColor: cssVar('backgroundSubdued'),
  },
  ':active': {
    backgroundColor: cssVar('backgroundMain'),
  },
  ':focus-visible': {
    outline: `2px solid ${cssVar('backgroundAccent')}`,
  },
});

const Description = styled.div({
  fontSize: 13,
});

const Heading = styled.div({
  fontSize: 16,
  fontWeight: 600,
});

const IconWrapper = styled.div({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  width: 32,
  height: 32,
  flexShrink: 0,
  borderRadius: 6,
  backgroundColor: cssVar('backgroundHeavy'),
});

const ActionsWrapper = styled(HStack)({
  gap: 8,
});

const ColumnsWrapper = styled(HStack)({
  width: '100%',
  maxWidth: '100%',
  overflow: 'hidden',
  textOverflow: 'ellipsis',
  whiteSpace: 'nowrap',
  gap: 16,
});

const ColumnIconWrapper = styled.div({
  opacity: 0.33,
});

const ColumnText = styled.span({
  fontSize: 12,
  display: 'inline-block',
  paddingTop: 2,
  color: cssVar('textSubdued'),
  opacity: 0.66,
});
