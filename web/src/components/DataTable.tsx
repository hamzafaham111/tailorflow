import { ReactNode } from 'react';

export interface Column<T> {
    header: string;
    accessor?: keyof T;
    render?: (item: T) => ReactNode;
    className?: string;
}

interface DataTableProps<T> {
    data: T[];
    columns: Column<T>[];
    onRowClick?: (item: T) => void;
    loading?: boolean;
    emptyMessage?: string;
    keyField?: keyof T;
}

function DataTable<T extends { id?: string | number }>({
    data,
    columns,
    onRowClick,
    loading = false,
    emptyMessage = 'No data found',
    keyField = 'id' as keyof T
}: DataTableProps<T>) {
    if (loading) {
        return (
            <div className="w-full bg-white rounded-lg shadow p-8 text-center text-gray-500">
                Loading...
            </div>
        );
    }

    if (data.length === 0) {
        return (
            <div className="w-full bg-white rounded-lg shadow p-8 text-center text-gray-500">
                {emptyMessage}
            </div>
        );
    }

    return (
        <div className="w-full bg-white rounded-lg shadow overflow-hidden">
            <div className="overflow-x-auto">
                <table className="w-full border-collapse text-left">
                    <thead>
                        <tr className="bg-gray-50 border-b border-gray-200">
                            {columns.map((column, index) => (
                                <th
                                    key={index}
                                    className={`px-6 py-3 text-xs font-semibold text-gray-600 uppercase tracking-wider ${column.className || ''}`}
                                >
                                    {column.header}
                                </th>
                            ))}
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200">
                        {data.map((item, rowIndex) => (
                            <tr
                                key={String(item[keyField] || rowIndex)}
                                onClick={() => onRowClick && onRowClick(item)}
                                className={`bg-white ${onRowClick ? 'cursor-pointer hover:bg-gray-50 transition-colors' : ''}`}
                            >
                                {columns.map((column, colIndex) => (
                                    <td
                                        key={colIndex}
                                        className={`px-6 py-4 text-sm text-gray-800 ${column.className || ''}`}
                                    >
                                        {column.render
                                            ? column.render(item)
                                            : column.accessor
                                                ? String(item[column.accessor])
                                                : ''}
                                    </td>
                                ))}
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
}

export default DataTable;
