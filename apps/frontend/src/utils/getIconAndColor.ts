import { EditorIcon } from '@decipad/ui';
import { ComponentProps } from 'react';

type Icon = ComponentProps<typeof EditorIcon>['icon'];
type IconColor = ComponentProps<typeof EditorIcon>['color'];

/**
 * Small helper to split the icon (Icon-Color) into 2 variables.
 */
export function getIconAndColor(
  iconString: string | undefined | null
): [Icon, IconColor] {
  if (!iconString) return ['Deci', 'Catskill'];

  const [icon, iconColor] = iconString.split('-');
  if (!iconColor) return ['Deci', 'Catskill'];

  return [icon, iconColor] as [Icon, IconColor];
}
