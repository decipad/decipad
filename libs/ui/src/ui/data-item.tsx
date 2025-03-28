import { Card } from './card';
import { cn } from '../utils';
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
    <Card className={cn('p-4', className)}>
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4 max-w-[85%]">
          <div className="bg-slate-100 p-3 rounded-md shrink-0">{icon}</div>
          <div className="min-w-0">
            <div className="flex items-center gap-2 mb-1">
              <span className="text-lg font-medium text-slate-700">
                {title}
              </span>
              {description && (
                <span className="text-slate-500">{description}</span>
              )}
            </div>
            <div className="flex items-center gap-4 text-sm text-slate-400 whitespace-nowrap overflow-hidden text-ellipsis w-full">
              {columns}
            </div>
          </div>
        </div>
        {actions && (
          <div className="flex items-center gap-2 shrink-0">{actions}</div>
        )}
      </div>
    </Card>
  );
}
