import styled from '@emotion/styled';
import { cssVar, p10Medium, p12Medium, p16Medium } from '../../primitives';

export const SelectorButton = styled.button({
  display: 'grid',
  gridTemplateColumns: '32px auto 32px',
  gap: 8,
  width: '100%',
  cursor: 'pointer',
});

export const Avatar = styled.div({
  width: 32,
  height: 32,
  borderRadius: 8,
  marginRight: 8,
  overflow: 'hidden',
});

export const Profile = styled.div({
  width: '100%',
  height: '100%',
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'flex-start',
  justifyContent: 'space-between',
});

export const Name = styled.p(p16Medium, {
  lineHeight: 1,
  margin: 0,
  color: cssVar('textDefault'),
  overflow: 'hidden',
  textOverflow: 'ellipsis',
  whiteSpace: 'nowrap',
});

export const Description = styled.p(p12Medium, {
  lineHeight: 1,
  margin: 0,
  color: cssVar('textDefault'),
  overflow: 'hidden',
  textOverflow: 'ellipsis',
  whiteSpace: 'nowrap',
});

type BadgeProps = {
  isPremium: boolean;
};

export const Badge = styled.span<BadgeProps>((props) => [
  p10Medium,
  {
    display: 'inline-block',
    padding: '2px 4px',
    borderRadius: 4,
    marginLeft: 4,
    lineHeight: 1,
    fontWeight: 500,
    color: cssVar('textDefault'),
    backgroundColor: props.isPremium ? 'red' : 'blue',
  },
]);
