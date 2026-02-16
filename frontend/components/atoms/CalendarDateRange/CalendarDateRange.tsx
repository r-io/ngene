import { Popover } from '@headlessui/react';
import { ChevronDownIcon, ChevronUpIcon } from '@heroicons/react/24/outline';
import { DateRange, RangeKeyDict } from '@umakantp/react-date-range';
import { FunctionComponent, useState } from 'react';
import { useDetectClickOutside } from 'react-detect-click-outside';

import Text from '../Text';

export interface CalendarRange {
	startDate: Date;
	endDate: Date;
	key: string;
}

type CalendarDateRangeProps = {
	selectionRange?: CalendarRange;
	handleSelect?: (rangesByKey: RangeKeyDict) => void;
	onSubmitClick?: () => void;
};

const CalendarDateRange: FunctionComponent<CalendarDateRangeProps> = ({
	selectionRange,
	handleSelect,
}) => {
	const [isOpen, setIsOpen] = useState(false);
	const secondRef = useDetectClickOutside({
		onTriggered: () => {
			if (isOpen) {
				setIsOpen(false);
			}
		},
	});

	return (
		<div ref={secondRef} className="border-r-2 border-gray-200">
			<Popover>
				<Popover.Button
					className={`
						flex items-center px-2 py-1 cursor-pointer 
						hover:bg-gray-200 active:bg-gray-100 mt-[3px] rounded-none
					`}
					onClick={() => {
						setIsOpen(!isOpen);
					}}
				>
					<Text color="text-primary-700" className="text-sm mr-1">
						Select Dates
					</Text>
					{isOpen ? (
						<ChevronUpIcon
							className="text-primary-700 stroke-2"
							width={16}
							height={16}
						/>
					) : (
						<ChevronDownIcon
							className="text-primary-700 stroke-2"
							width={16}
							height={16}
						/>
					)}
				</Popover.Button>
				<Popover.Panel>
					<div className="shadow h-auto w-56 absolute bg-white z-[100]">
						{selectionRange && (
							<DateRange
								onChange={handleSelect}
								ranges={[selectionRange]}
								rangeColors={['#ED2820', '#ED2820', '#ED2820']}
							/>
						)}
					</div>
				</Popover.Panel>
			</Popover>
		</div>
	);
};

export default CalendarDateRange;
