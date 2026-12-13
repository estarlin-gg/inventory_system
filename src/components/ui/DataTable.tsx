import type {
  HTMLAttributes,
  ReactNode,
  TdHTMLAttributes,
  ThHTMLAttributes,
} from "react";

interface DataTableProps {
  children: ReactNode;
  className?: string;
}

export const DataTable = ({ children, className = "" }: DataTableProps) => (
  <div className={`overflow-x-auto ${className}`}>
    <table className="w-full text-left text-sm">{children}</table>
  </div>
);

export const TableHead = ({
  children,
  className = "",
}: HTMLAttributes<HTMLTableSectionElement>) => (
  <thead
    className={`border-b border-gray-200 bg-gray-100 text-xs uppercase text-gray-500 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-400 ${className}`}
  >
    {children}
  </thead>
);

export const TableBody = ({
  children,
  className = "",
}: HTMLAttributes<HTMLTableSectionElement>) => (
  <tbody className={`divide-y divide-gray-200 dark:divide-gray-700 ${className}`}>
    {children}
  </tbody>
);

export const TableRow = ({
  children,
  className = "",
  ...props
}: HTMLAttributes<HTMLTableRowElement>) => (
  <tr
    {...props}
    className={`bg-white transition-colors hover:bg-gray-50 dark:bg-gray-800 dark:hover:bg-gray-700 ${className}`}
  >
    {children}
  </tr>
);

export const TableHeadCell = ({
  children,
  className = "",
  ...props
}: ThHTMLAttributes<HTMLTableCellElement>) => (
  <th
    {...props}
    className={`whitespace-nowrap px-4 py-3 font-medium ${className}`}
  >
    {children}
  </th>
);

export const TableCell = ({
  children,
  className = "",
  ...props
}: TdHTMLAttributes<HTMLTableCellElement>) => (
  <td
    {...props}
    className={`px-4 py-3 text-gray-700 dark:text-gray-300 ${className}`}
  >
    {children}
  </td>
);

interface EmptyStateProps {
  icon?: ReactNode;
  title: string;
  description?: string;
  className?: string;
}

export const EmptyState = ({
  icon,
  title,
  description,
  className = "",
}: EmptyStateProps) => (
  <div
    className={`flex flex-col items-center justify-center gap-2 px-6 py-10 text-center ${className}`}
  >
    {icon && <div className="text-gray-400 dark:text-gray-500">{icon}</div>}
    <div>
      <p className="font-medium text-gray-600 dark:text-gray-300">{title}</p>
      {description && (
        <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
          {description}
        </p>
      )}
    </div>
  </div>
);
