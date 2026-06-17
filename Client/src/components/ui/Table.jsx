import clsx from 'clsx';
import { Button } from './Button';

export const Pagination = ({ page, pages, total, onPageChange }) => {
  if (pages <= 1) return null;

  return (
    <div className="flex items-center justify-between border-t border-slate-200 pt-4">
      <p className="text-sm text-slate-500">
        Page {page} of {pages} ({total} total)
      </p>
      <div className="flex gap-2">
        <Button
          variant="secondary"
          size="sm"
          disabled={page <= 1}
          onClick={() => onPageChange(page - 1)}
        >
          Previous
        </Button>
        <Button
          variant="secondary"
          size="sm"
          disabled={page >= pages}
          onClick={() => onPageChange(page + 1)}
        >
          Next
        </Button>
      </div>
    </div>
  );
};

export const Table = ({ children, className }) => (
  <div className={clsx('overflow-x-auto', className)}>
    <table className="w-full text-left text-sm">{children}</table>
  </div>
);

export const TableHead = ({ children }) => (
  <thead>
    <tr className="border-b border-slate-200 text-xs font-semibold uppercase tracking-wider text-slate-500">
      {children}
    </tr>
  </thead>
);

export const TableBody = ({ children }) => (
  <tbody className="divide-y divide-slate-100">{children}</tbody>
);

export const TableRow = ({ children, onClick, className }) => (
  <tr
    className={clsx(
      'transition-colors hover:bg-slate-50',
      onClick && 'cursor-pointer',
      className
    )}
    onClick={onClick}
  >
    {children}
  </tr>
);

export const TableCell = ({ children, className }) => (
  <td className={clsx('px-4 py-3 text-slate-700', className)}>{children}</td>
);

export const TableHeaderCell = ({ children, className }) => (
  <th className={clsx('px-4 py-3', className)}>{children}</th>
);
