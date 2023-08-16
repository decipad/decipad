import { getIconAndColor } from './getIconAndColor';

it('returns correct icon and color', () => {
  const [icon, color] = getIconAndColor('Icon-Color');
  expect(icon).toBe('Icon');
  expect(color).toBe('Color');
});

it('Returns defaults when no icon and color are present', () => {
  const [icon, color] = getIconAndColor(
    'it_really_wasnt_a_good_choice_to_have_these_be_the_same_field!'
  );
  expect(icon).toBe('Deci');
  expect(color).toBe('Catskill');
});

it('Returns defaults when null', () => {
  const [icon, color] = getIconAndColor(null);
  expect(icon).toBe('Deci');
  expect(color).toBe('Catskill');
});

it('Returns correct split', () => {
  const [icon, color] = getIconAndColor('AnIcon-AColor');
  expect(icon).toBe('AnIcon');
  expect(color).toBe('AColor');
});
