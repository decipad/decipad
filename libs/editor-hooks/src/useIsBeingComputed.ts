import { useComputer } from './useComputer';

export const useIsBeingComputed = (blockId: string): boolean => {
  const computer = useComputer();
  const isBeingComputed = computer.computing$.use(blockId)?.[1] ?? false;
  if (isBeingComputed) {
    console.log(Date.now(), `>>>>>> ${blockId} is being computed:`);
  } else {
    console.log(Date.now(), `<<<<< ${blockId} finished being computed:`);
  }
  return isBeingComputed;
};
