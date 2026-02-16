import React from 'react';

export interface WizardSetupStepsProps {
	activeStep: number;
}

const WizardSetupSteps: React.FC<WizardSetupStepsProps> = ({ activeStep }) => {
	const activeState = 'bg-[#ED2820] border-4 border-[#F9B7B5]';

	return (
		<div className="flex items-center justify-center">
			<div
				className={`bg-[#ED2820] flex h-[48px] w-[48px] rounded-full items-center justify-center text-white ${
					activeStep >= 1 ? activeState : 'bg-gray-300'
				}`}
			>
				1
			</div>
			<div className="w-6 xl:w-8 2xl:w-14 h-1 border-2 bg-gray-300" />
			<div
				className={`flex h-[48px] w-[48px] rounded-full items-center justify-center text-white ${
					activeStep >= 2 ? activeState : 'bg-gray-300'
				}`}
			>
				2
			</div>
			<div className="w-6 xl:w-8 2xl:w-14 h-1 border-2 bg-gray-300" />
			<div
				className={`flex h-[48px] w-[48px] rounded-full items-center justify-center text-white ${
					activeStep >= 3 ? activeState : 'bg-gray-300'
				}`}
			>
				3
			</div>
			<div className="w-6 xl:w-8 2xl:w-14 h-1 border-2 bg-gray-300" />
			<div
				className={`flex h-[48px] w-[48px] rounded-full items-center justify-center text-white ${
					activeStep >= 4 ? activeState : 'bg-gray-300'
				}`}
			>
				4
			</div>
			<div className="w-6 xl:w-8 2xl:w-14 h-1 border-2 bg-gray-300" />
			<div
				className={`flex h-[48px] w-[48px] rounded-full items-center justify-center text-white ${
					activeStep >= 5 ? activeState : 'bg-gray-300'
				}`}
			>
				5
			</div>
		</div>
	);
};

export default WizardSetupSteps;
