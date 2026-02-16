import { CheckIcon } from '@heroicons/react/24/outline';
import Button from 'components/atoms/Button';
import Select from 'components/atoms/Select';
import React, { useEffect, useState } from 'react';

export interface ILicenseTypeProps {
	type: string;
	description?: string;
	items: { id: number; label: string }[];
	buttonType?: 'primary' | 'secondary' | 'tertiary';
	buttonText?: string;
	buttonIcon?: 'default' | 'next' | 'previous';
	onButtonClick?: (priceId: string | null, quantity: number) => void;
	pricingOptions?: { id: string; label: string }[];
	quantityOptions?: { id: string; label: string }[];
	minHeight?: boolean;
	isSelected?: boolean;
	price?: number;
	period?: string;
}

const LicenseTypeCard: React.FC<ILicenseTypeProps> = ({
	type,
	items,
	description,
	buttonType = 'primary',
	buttonText,
	buttonIcon,
	pricingOptions,
	quantityOptions,
	onButtonClick,
	minHeight = true,
	isSelected = false,
	price,
	period,
}) => {
	const [pricing, setPricing] = useState<string | null>(null);
	const handleChangePricing = (value: string) => {
		const id = pricingOptions?.find((pricing) => pricing.id === value)?.id;
		if (id) {
			setPricing(id);
		}
	};
	useEffect(() => {
		if (pricingOptions?.length) {
			setPricing(pricingOptions[0].id);
		}
	}, [pricingOptions]);

	const [quantity, setQuantity] = useState<number | null>(null);
	const handleChangeQuantity = (value: string) => {
		setQuantity(Number(value));
	};
	useEffect(() => {
		if (quantityOptions?.length) {
			setQuantity(Number(quantityOptions[0].label));
		}
	}, [quantityOptions]);

	const handleOnButtonClick = () => {
		if (onButtonClick) {
			onButtonClick(pricing, quantity || 1);
		}
	};

	const setMinHeightClassname = () => {
		if (minHeight) return 'min-h-[400px]';
	};

	const setBorderClassname = () => {
		if (isSelected) return 'border border-blue';
	};

	const setButtonClassname = () => {
		if (isSelected)
			return 'flex justify-center items-center p-4 rounded-full bg-blue text-white border border-blue';
	};

	return (
		<div
			className={` flex flex-col bg-white grow shadow-lg rounded-lg py-6 px-4 max-w-[830px] mb-8 ${setMinHeightClassname()} ${setBorderClassname()}`}
		>
			<h1 className="text-lg font-bold text-center">{type}</h1>
			<hr
				className={`min-w-full my-4 border-t-2 ${
					isSelected ? 'border-blue' : 'border-primary'
				}`}
			/>
			<div className="h-32">
			{description && <p className="mb-4 text-sm font-bold">{description}</p>}
			{items.length && (
					<ul className="pl-6 list-disc">
						{items.map((item) => {
							return (
								<li className="text-sm text-gray-700 mb-1" key={item.id}>
									{item.label}
								</li>
							);
						})}
					</ul>
			)}
			</div>
			<div className="my-auto" />
			{quantityOptions?.length && (
				<Select
					className="w-28"
					label="Quantity"
					options={quantityOptions}
					selected={quantityOptions[0].label}
					onChange={handleChangeQuantity}
					rounded
				/>
			)}
			{pricingOptions?.length && (
				<div className="mt-2">
					<p className="mb-2 text-sm font-medium">Select a pricing option:</p>
					<div className="space-y-2">
						{pricingOptions.map((option) => (
							<button
								key={option.id}
								className={`w-full p-3 text-left border rounded-md text-sm ${
									pricing !== option.id 
										? 'border-gray-200 bg-white text-gray-700 font-bold' 
										: 'border-blue-500 bg-blue-50 text-blue-700 hover:bg-blue-100'
								}`}
								onClick={() => {
									handleChangePricing(option.id);
								}}
							>
								{option.label}
							</button>
						))}
					</div>
				</div>
			)}
			{price && period && (
				<p className="p-2 mt-5 mb-4 text-sm border rounded-lg font-extralight">
					<span className={isSelected ? 'text-blue' : 'text-red'}>
						$USD {price}{' '}
					</span>{' '}
					{period}
				</p>
			)}
			<Button
				navigate={isSelected ? 'default' : buttonIcon}
				type={isSelected ? 'custom' : buttonType}
				className={`${
					pricingOptions?.length ? 'mt-4' : 'mt-auto'
				} ${setButtonClassname()}`}
				onClick={handleOnButtonClick}
			>
				{isSelected ? 'SELECTED' : buttonText}
				{isSelected && <CheckIcon height={16} className="ml-4" />}
			</Button>
		</div>
	);
};
export default LicenseTypeCard;
