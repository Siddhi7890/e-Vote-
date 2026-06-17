import clsx from 'clsx';
import { STATUS_COLORS } from '../../utils/constants';
import { capitalize } from '../../utils/formatters';

export const Badge = ({ status, className }) => {
  const colorClass = STATUS_COLORS[status] || 'bg-slate-100 text-slate-700';

  return (
    <span
      className={clsx(
        'inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium capitalize',
        colorClass,
        className
      )}
    >
      {capitalize(status?.replace(/_/g, ' ') || '')}
    </span>
  );
};
