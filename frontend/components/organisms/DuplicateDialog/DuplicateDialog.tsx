import { CheckIcon, XMarkIcon } from '@heroicons/react/24/solid';
import Heading from 'components/atoms/Heading';
import Input from 'components/atoms/Input';
import Text from 'components/atoms/Text';
import ButtonWithIcon from 'components/molecules/ButtonWithIcon';
import React, { useState } from 'react';

interface IDuplicateDialog {
	title: string;
	defaultName?: string;
	placeholder?: string;
	error?: string;
	onSubmit: (name: string) => void;
	onClose: () => void;
}

const DuplicateDialog: React.FC<IDuplicateDialog> = ({
	title,
	defaultName = '',
	placeholder = '',
	error,
	onSubmit,
	onClose,
}) => {
	const [name, setName] = useState(defaultName);

	const handleSubmit = (event: React.FormEvent) => {
		event.preventDefault();
		onSubmit(name);
	};

	const handleClickClose = () => {
		onClose();
	};

	return (
		<form
			className="bg-white h-auto px-8 pb-12 pt-4 max-w-[471px] w-full space-y-8 rounded-md !relative"
			onSubmit={handleSubmit}
		>
			<XMarkIcon
				className="absolute w-6 h-6 text-gray-300 cursor-pointer stroke-gray-200 top-4 right-4"
				onClick={handleClickClose}
			/>

			<Heading
				type="h2"
				className="w-full text-center text-black !font-inter !font-light tracking-wider !text-xl uppercase"
				colour="tertiary"
			>
				{title}
			</Heading>
			<Input
				inputClassName="text-center bg-gray-100 pl-10 mx-auto w-4/5 placeholder-gray-500 font-light text-sm	bg-gray-50 -mt-3"
				id="name"
				type="text"
				placeholder={placeholder}
				value={name}
				onChange={setName}
				isAutoComplete={false}
			/>
			<ButtonWithIcon
				className="mx-auto bg-red-400 w-28"
				title={'Duplicate'}
				icon={CheckIcon}
				isSubmit
				isDisabled={name.length === 0}
			/>
			{error && (
				<Text className="flex justify-center" color="text-primary" type="bold">
					{error}
				</Text>
			)}
		</form>
	);
};

export default DuplicateDialog; 