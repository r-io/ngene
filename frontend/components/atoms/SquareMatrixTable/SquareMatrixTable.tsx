import { Table, flexRender } from '@tanstack/react-table';

export interface ISquareMatrixTable<T> {
	table: Table<T>;
}

function SquareMatrixTable<T>({ table }: ISquareMatrixTable<T>) {
	const { headers } = table.getHeaderGroups()[0];

	return (
		<table className="my-4">
			<tr className="bg-gray-200 border-b border-gray-300">
				<th className="px-3 py-3 text-xs text-gray-800 border-r border-gray-300" />
				{headers.map((header) => (
					<th className="px-3 py-3 text-xs text-gray-800" key={header.id}>
						{flexRender(header.column.columnDef.header, header.getContext())}
					</th>
				))}
			</tr>
			{table.getRowModel().rows.map((row, index) => (
				<tr
					className={index % 2 === 0 ? 'bg-white' : 'bg-gray-200'}
					key={row.id}
				>
					<th
						className="px-3 py-3 text-xs text-gray-800 border-r border-gray-300"
						key={headers[index].id}
					>
						{flexRender(
							headers[index].column.columnDef.header,
							headers[index].getContext()
						)}
					</th>
					{row.getVisibleCells().map((cell) => (
						<td
							key={cell.id}
							className="px-3 py-3 text-sm text-center text-gray-900"
						>
							{flexRender(cell.column.columnDef.cell, cell.getContext())}
						</td>
					))}
				</tr>
			))}
		</table>
	);
}

export default SquareMatrixTable;
