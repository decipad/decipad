import { FC } from 'react';
import { Dot } from '..';
import { ColorStatusProps, statusColors } from './ColorStatus';

export const ColorStatusCircle = ({
  name = 'Draft',
}: ColorStatusProps): ReturnType<FC> => {
  return <Dot color={statusColors[name]} variant />;
};
