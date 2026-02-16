import Heading from 'components/atoms/Heading';
import React, { ReactNode } from 'react';

export interface WizardContainerProps {
	children: ReactNode;
	heading: string;
}

const WizardContainer: React.FC<WizardContainerProps> = ({
	children,
	heading,
}) => {
	return (
		<div className="w-[930px] h-[710px] bg-white shadow-md rounded-lg mx-auto overflow-auto">
			<div className="mx-8 mt-8">
				<Heading
					type="h3"
					colour="text-white"
					isCentered
					className="py-4 bg-gray-800 rounded-lg mb-8"
				>
					{heading}
				</Heading>
				{children}
			</div>
		</div>
	);
};

export default WizardContainer;
