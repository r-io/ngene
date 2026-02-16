import { CheckIcon, XMarkIcon } from '@heroicons/react/24/solid';
import Heading from 'components/atoms/Heading';
import ButtonWithIcon from 'components/molecules/ButtonWithIcon';
import React, { useEffect } from 'react';
import { useMarkAsDemoProjectMutation } from 'redux/api/demoProjectAPI';

interface IMakeDemoDialog {
	type: 'folder' | 'design' | 'project';
	id?: number;
	name?: string;
	onCloseDialog: () => void;
	onRefetch: () => void;
}

const MakeDemoDialog: React.FC<IMakeDemoDialog> = ({
	id = 0,
	name = '',
	onCloseDialog,
	onRefetch,
	type,
}) => {


	const [markeAsDemo,{isSuccess}]= useMarkAsDemoProjectMutation();

	const handleConfirm = () => {
		markeAsDemo({projectId:id});
	};

	const handleClickClose = () => {
		onCloseDialog();
	};

	useEffect(() => {
		if (
			isSuccess
		) {
			onCloseDialog();
			onRefetch();
		}
	}, [
		isSuccess,
		onCloseDialog,
		onRefetch,
	]);

	return (
		<div className="h-auto px-8 pb-12 pt-4 max-w-[471px] w-full space-y-8 rounded-md !relative">
			<XMarkIcon
				className="absolute w-6 h-6 text-gray-300 cursor-pointer stroke-gray-200 top-4 right-4"
				onClick={handleClickClose}
			/>

			<Heading
				type="h2"
				className="w-full text-center text-black !font-inter !font-light tracking-wider !text-xl "
				colour="tertiary"
			>
				Are you sure you want to move this project to Demo Projects?
			</Heading>
			<div className="flex justify-center space-x-4">
				<ButtonWithIcon
					className="bg-red-400 w-28"
					title={'Cancel'}
					icon={XMarkIcon}
					onClick={handleClickClose}
				/>
				<ButtonWithIcon
					className="bg-red-400 w-28"
					title={'Yes'}
					icon={CheckIcon}
					onClick={handleConfirm}
				/>
			</div>
		</div>
	);
};

export default MakeDemoDialog;
