import { TableMapper } from 'components/molecules/Table/Table';

export interface TableRowProps<T, U = {}> {
	data: T;
	mapper: TableMapper<T, U>;
	additionalData?: U;
	rowClassName?: string;
}

function TableRow<T, U>({
	data,
	mapper,
	additionalData,
	rowClassName = '',
}: TableRowProps<T, U>) {
	return (
		<tr className={rowClassName} key={Math.random()}>
			{mapper.map(({ heading, render }) => (
				<td
					key={heading}
					className={
						'py-3 pl-4 pr-3 text-sm font-medium text-secondary-700 sm:pl-6  w-32 break-all'
					}
				>
					{render(data, additionalData)}
				</td>
			))}
		</tr>
	);
}

export default TableRow;
