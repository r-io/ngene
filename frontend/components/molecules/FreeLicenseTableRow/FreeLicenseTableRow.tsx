import Button from 'components/atoms/Button';
import { TableMapper } from 'components/molecules/Table/Table';

export interface FreeLicenseTableRowProps<T, U = {}> {
	data: T;
	mapper: TableMapper<T, U>;
	additionalData?: U;
	rowClassName?: string;
	isGroup?: boolean;
	groupCount?: number;
	isExpanded?: boolean;
	onExpand?:()=>void;
}

function FreeLicenseTableRow<T, U>({
	data,
	mapper,
	additionalData,
	rowClassName = '',
	isGroup = false,
	groupCount = 1,
	isExpanded= false,
	onExpand= ()=>{},
}: FreeLicenseTableRowProps<T, U>) {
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
					
			{isGroup &&
				<td className='py-3 pl-4 pr-3 text-sm font-medium text-secondary-700 sm:pl-6  w-32 break-all'>
					{groupCount}
				</td>
			}

			{!isGroup &&
				<td className='py-3.5 hover:bg-red-50 text-left text-sm text-gray-900 sm:pl-4 align-bottom'>
					
				</td>
			}

			{isGroup && groupCount!==1 &&
				<td>
					<div className='w-20'>
					<Button 
					onClick={onExpand}
					type='secondary'
					className='bg-red-50 hover:bg-red-50 text-black active:text-black hover:text-black border-transparent' >
						{ !isExpanded ?'Show All': 'Hide All'}
					</Button>
					</div>
				</td>
			}


		</tr>
	);
}

export default FreeLicenseTableRow;
