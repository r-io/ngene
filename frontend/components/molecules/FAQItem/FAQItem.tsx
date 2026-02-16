import { ChevronDownIcon } from '@heroicons/react/24/outline';
import Text from 'components/atoms/Text';
import { useState } from 'react';
import Collapsible from 'react-collapsible';

import IconImage from '../IconImage';

export interface IFAQItem {
	question: string;
	answer: string;
}

const FAQItem: React.FC<IFAQItem> = ({ question, answer }) => {
	const [isOpen, setIsOpen] = useState(false);

	const handleOpen = () => {
		setIsOpen(true);
	};

	const handleClose = () => {
		setIsOpen(false);
	};

	return (
		<Collapsible
			easing="ease-in-out"
			trigger={
				<div
					className={`flex justify-between border-gray-200 border-[1px] p-4 w-full rounded-t-md transition-all duration-300 ${
						isOpen ? 'bg-gray-200' : 'rounded-b-md'
					}`}
				>
					<Text
						color={isOpen ? 'text-black' : 'text-gray-500'}
						type={isOpen ? 'bold' : 'default'}
					>
						{question}
					</Text>
					<IconImage
						className={` stroke-2 transition-all duration-300 ${
							isOpen ? 'rotate-180 stroke-black' : 'stroke-gray-500'
						}`}
						icon={ChevronDownIcon}
						iconSize={20}
					/>
				</div>
			}
			onTriggerOpening={handleOpen}
			onTriggerClosing={handleClose}
			open={isOpen}
		>
			<div className="flex p-4 h-full border-gray-200 border-[1px] rounded-b-md">
				<Text color="text-gray-500">{answer}</Text>
			</div>
		</Collapsible>
	);
};

export default FAQItem;
