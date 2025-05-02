import { FC } from 'react';
import { DataSet } from '../../icons/DataSet';

export const EmptyDataSetList: FC = () => {
  return (
    <div className="w-full h-full min-h-[200px] flex flex-col justify-center items-center text-center rounded-xl">
      <div className="w-10 h-10 rounded-lg bg-slate-100">
        <DataSet />
      </div>
      <p className="text-textTitle text-sm font-normal pt-4">
        No datasets created
      </p>
      <p className="text-slate-500 text-sm font-normal px-[10%] pb-4">
        Create a new dataset to get started
      </p>
    </div>
  );
};
