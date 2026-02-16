import { ChevronUpDownIcon } from '@heroicons/react/24/outline';
import React from 'react';

export interface IToggleSortDirection {
	className?: string;
	value: boolean | null;
	onChange: (value: boolean | null, id?: number | string) => void;
}

const ToggleSortDirection: React.FC<IToggleSortDirection> = ({
	className = '',
	value = false,
	onChange,
}) => {
	const open = value;

	const handleChange = () => {
		onChange(value);
	};

	return (
		<button onClick={handleChange} type="button">
			<span className="flex items-center pointer-events-none">
				{open ? (
					<div>
						<ChevronUpDownIcon
							className="w-5 h-5 text-primary"
							aria-hidden="true"
							color="black"
						/>
					</div>
				) : (
					<ChevronUpDownIcon
						className="w-5 h-5 text-primary"
						aria-hidden="true"
					/>
				)}
			</span>
		</button>
	);
};

export default ToggleSortDirection;
