import { XMarkIcon } from '@heroicons/react/24/solid';
import Heading from 'components/atoms/Heading';
import ButtonWithIcon from 'components/molecules/ButtonWithIcon';
import experimentIcon from 'public/experiment-icon.svg';
import importDesignIcon from 'public/import-design-icon.svg';
// import wizardIcon from 'public/wizard-icon.svg';
import React from 'react';

interface IStartOptions {
	onClose: () => void;
	// onScriptSetupWizard: () => void;
	onBlankScript: () => void;
	onImportDesignMatrix: () => void;
}

const StartOptions: React.FC<IStartOptions> = ({
	onClose,
	// onScriptSetupWizard,
	onBlankScript,
	onImportDesignMatrix,
}) => {
	return (
		<div className="flex items-center justify-center bg-gray-200 grow">
			<div className="bg-white h-auto px-8 pb-12 pt-4 max-w-[471px] w-full space-y-2 rounded-md shadow-lg !relative">
				<XMarkIcon
					className="absolute w-6 h-6 text-gray-300 cursor-pointer stroke-gray-200 top-4 right-4"
					onClick={onClose}
				/>
				<Heading
					type="h2"
					className="w-full text-center text-black !font-inter !font-light !tracking-wider !mt-6 !text-xl "
					colour="tertiary"
				>
					HOW WOULD YOU LIKE TO START?
				</Heading>
				<div className="p-2" />
				{/* <ButtonWithIcon
					className="mx-auto"
					title={'Script Setup Wizard'}
					icon={wizardIcon}
					iconSize={22}
					onClick={onScriptSetupWizard}
				/> */}
				<ButtonWithIcon
					className="mx-auto"
					title={'Blank Script'}
					icon={experimentIcon}
					iconSize={22}
					onClick={onBlankScript}
				/>
				<ButtonWithIcon
					className="mx-auto"
					title={'Import Design Matrix'}
					icon={importDesignIcon}
					iconSize={22}
					onClick={onImportDesignMatrix}
				/>
			</div>
		</div>
	);
};

export default StartOptions;
