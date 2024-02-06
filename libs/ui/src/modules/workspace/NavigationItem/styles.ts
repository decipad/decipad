import styled from '@emotion/styled';
import { cssVar, easingTiming } from 'libs/ui/src/primitives';
import { Anchor } from 'libs/ui/src/utils';

export const CollapsibleContainer = styled.div({
  width: '100%',
});

type ItemButtonProps = {
  isActive?: boolean;
};

export const ItemButton = styled.button<ItemButtonProps>((props) => [
  {
    width: '100%',
    display: 'grid',
    cursor: 'pointer',
    borderRadius: 8,
    color: cssVar('textSubdued'),
    transition: `all 50ms ${easingTiming.easeIn}`,

    '&:hover, &:focus': {
      backgroundColor: cssVar('backgroundHeavy'),
      transition: `all 150ms ${easingTiming.easeOut}`,
    },

    '&:active': {
      backgroundColor: cssVar('backgroundHeavy'),
      color: cssVar('textHeavy'),
      transform: 'scale(0.98)',

      transition: `all 150ms ${easingTiming.easeOut}`,
    },
  },
  props.isActive && {
    backgroundColor: cssVar('backgroundHeavy'),
    color: cssVar('textHeavy'),
  },
]);

export const ItemAnchor = styled(Anchor)({
  width: '100%',
  cursor: 'pointer',
});
