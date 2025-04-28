import { FC } from 'react';
import { DataSet } from '../../icons/DataSet';

export const EmptyDataSet: FC = () => {
  return (
    <div className="w-full h-full min-h-[200px] flex flex-col justify-center items-center text-center rounded-xl border border-border">
      <div className="w-10 h-10 rounded-lg bg-slate-100">
        <DataSet />
      </div>
      <p className="text-textTitle text-sm font-normal pt-4">
        No data set to preview
      </p>
      <p className="text-slate-500 text-sm font-normal px-[10%]">
        Query a data set or upload a CSV
      </p>
    </div>
  );
};
