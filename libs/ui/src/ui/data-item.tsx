import { Card } from './card';
import { cn } from '../utils';
import { Kind } from '../utils/icons';
import { getIconComponentForType } from '../utils/icons';
type MetricCardProps = {
  title: string;
  description?: React.ReactNode;
  icon: React.ReactNode;
  columns: React.ReactNode;
  actions?: React.ReactNode;
  className?: string;
};

export function DataItem({
  className,
  title,
  description,
  icon,
  columns,
  actions,
}: MetricCardProps) {
  return (
    <Card className={cn('px-3 py-2 hover:bg-slate-50', className)}>
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4 max-w-[85%]">
          <div className="bg-slate-100 p-2 rounded-sm shrink-0">{icon}</div>
          <div className="flex flex-col min-w-0">
            <div className="flex items-center gap-2">
              <span className="text-md font-medium text-slate-700">
                {title}
              </span>
              {description && (
                <span className="text-slate-500">{description}</span>
              )}
            </div>
            {columns && (
              <div className="flex items-center gap-4 text-sm text-slate-400 whitespace-nowrap overflow-hidden text-ellipsis w-full -mt-1">
                {columns}
              </div>
            )}
          </div>
        </div>
        {actions && (
          <div className="flex items-center gap-2 shrink-0">{actions}</div>
        )}
      </div>
    </Card>
  );
}

export const DataItemColumn = ({
  type,
  children,
  className,
}: {
  type: Kind;
  children: React.ReactNode;
  className?: string;
}) => {
  const Icon = getIconComponentForType(type);
  return (
    <div className={cn('flex items-center gap-1 shrink-0', className)}>
      <Icon className="opacity-60" width={16} height={16} />
      {children}
    </div>
  );
};
