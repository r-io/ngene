import { InformationCircleIcon } from '@heroicons/react/24/outline';
import CheckIcon from 'assets/images/checkmark.svg';
import React from 'react';
import { Tooltip } from 'react-tooltip';
import 'react-tooltip/dist/react-tooltip.css';
import FeatureBreakdownList from './FeatureBreakdown.json';

const FeatureBreakdown: React.FC = () => {
	const getBgColor = (value: string | boolean, index: number): string => {
		const isEven = index % 2 === 0;
		if (value !== false && isEven) {
			return 'bg-green-100';
		}
		if (value !== false && !isEven) {
			return 'bg-green-50';
		}
		return '';
	};

	return (
		<div className="max-w-[830px] w-full mb-12">
			<div className="grid grid-cols-5">
				<span className="col-span-2 p-4" />
				<span className="p-4 font-bold text-center">Trial</span>
				<span className="p-4 font-bold text-center">Standard</span>
				<span className="p-4 font-bold text-center">Advanced</span>
			</div>
			{FeatureBreakdownList.map((row, index) => {
				return (
					<div
						key={row.id}
						className={`grid grid-cols-5 text-sm ${
							index % 2 === 0 ? 'bg-gray-50' : 'bg-white'
						}`}
					>
						<span
							className={`${
								index === 0 ? 'border-t-1' : 'border-t-0'
							} flex items-center col-span-2 px-4 py-2 border border-gray-250`}
						>
							<p>{row.label}</p>
							{row.tooltip && (
								<InformationCircleIcon
									height={14}
									className="ml-2"
									data-tooltip-id="table-tooltip"
									data-tooltip-content={row.tooltip}
								/>
							)}
						</span>
						<span
							className={`flex items-center text-green-500 font-bold  border border-gray-250 justify-center px-4 py-2
								${index === 0 ? 'border-t-1' : 'border-t-0'}
								${getBgColor(row.basic, index)}`}
						>
							{row.basic === true ? <CheckIcon /> : row.basic || ''}
						</span>
						<span
							className={`
								flex items-center text-green-500 font-bold  border border-gray-250 justify-center px-4 py-2
								${index === 0 ? 'border-t-1' : 'border-t-0'}
								${getBgColor(row.standard, index)}`}
						>
							{row.standard === true ? <CheckIcon /> : row.standard || ''}
						</span>
						<span
							className={`
								flex items-center text-green-500 font-bold  border border-gray-250 justify-center px-4 py-2
								${index === 0 ? 'border-t-1' : 'border-t-0'}
								${getBgColor(row.advanced, index)}`}
						>
							{row.advanced === true ? <CheckIcon /> : row.advanced || ''}
						</span>
					</div>
				);
			})}
			<Tooltip id="table-tooltip" />
		</div>
	);
};

export default FeatureBreakdown;
