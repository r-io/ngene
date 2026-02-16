import { InformationCircleIcon } from '@heroicons/react/24/outline';
import { EyeIcon, EyeSlashIcon, XMarkIcon } from '@heroicons/react/24/solid';
import IconImage from 'components/molecules/IconImage';
import React, { useEffect, useState } from 'react';
import { IconOrImage } from 'types/IconImage';
export interface IIcon {
	className: string;
}

export interface IInput {
	type: string;
	id?: string;
	placeholder?: string;
	label?: string;
	onChange?: any;
	value: number | string;
	defaultValue?: number | string;
	helpText?: string;
	required?: boolean;
	errorMessage?: string;
	isInvalid?: boolean;
	cornerHint?: string;
	passwordHideShow?: boolean;
	Icon?: IconOrImage;
	iconPosition?: 'leading' | 'trailing';
	clearIcon?: boolean;
	isDisabled?: boolean;
	className?: string;
	size?: 'normal' | 'small';
	iconClassName?: string;
	inputClassName?: string;
	forwardedRef?: ((elem: HTMLInputElement) => HTMLInputElement) | null;
	errorWithIcon?: boolean;
	onBlur?: () => void;
	isAutoComplete?: boolean;
	min?: number;
}

const Input: React.FC<IInput> = ({
	label,
	placeholder,
	type,
	id,
	value,
	defaultValue,
	onChange,
	helpText,
	required = false,
	errorMessage,
	cornerHint,
	passwordHideShow = false,
	Icon,
	iconClassName = '',
	iconPosition = 'leading',
	inputClassName = '',
	clearIcon = false,
	isDisabled = false,
	isInvalid = false,
	className = '',
	size = 'normal',
	forwardedRef,
	errorWithIcon,
	onBlur,
	isAutoComplete = true,
	min
}) => {
	const [showPassword, setShowPassword] = useState<boolean>(false);
	const [stateValue, setValue] = useState(value);

	useEffect(() => {
		setValue(value);
	}, [value]);

	const handleOnChange = (val: string) => {
		setValue(val);
		onChange?.(val);
	};

	const handleOnBlur = () => {
		if (!onBlur) return;
		onBlur();
	};

	const inputBaseStyle =
		isInvalid || errorMessage
			? 'py-3 block w-full border-red-300 focus:ring-red-500 focus:border-red-500 sm:text-sm rounded-md text-primary placeholder-red-300 focus:outline-none'
			: 'h-[42px]py-3 block w-full border-[#D1D5DB] bg-[#F9FAFB] focus:ring-[#4BC6DE] focus:border-[#4BC6DE] rounded-md text-[#6B7280] focus:text-black  disabled:cursor-not-allowed';

	const isLeadingIcon = () => {
		return Icon && iconPosition === 'leading';
	};

	const handleFocus = (event: { target: { select: () => any } }) =>
		event.target.select();

	return (
		<div className={`${className}`}>
			{label && (
				<div className={cornerHint && 'flex justify-between'}>
					<label
						htmlFor={id}
						className="block text-sm font-bold tracking-normal font-inter text-[#111928]"
					>
						{label}
					</label>
					{cornerHint && (
						<span className="text-sm text-gray-500" id="email-optional">
							{cornerHint}
						</span>
					)}
				</div>
			)}
			<div className={'mt-1 relative rounded-lg shadow-sm'}>
				{Icon && (
					<div
						className={`absolute inset-y-0 ${
							isLeadingIcon() ? 'left-0 pl-3' : 'right-0 pr-3'
						} flex items-center pointer-events-none`}
					>
						{
							<IconImage
								className={`h-5 w-5 text-gray-500 ${iconClassName} stroke-gray-500`}
								icon={Icon}
							/>
						}
					</div>
				)}
				{clearIcon && value.toString().length > 0 && (
					<div className="absolute inset-y-0 right-0 flex items-center pr-3 cursor-pointer">
						<XMarkIcon
							className="w-5 h-5 text-gray-500"
							onClick={() => handleOnChange('')}
						/>
					</div>
				)}

				<input
					type={showPassword ? 'text' : type}
					name={id}
					id={id}
					defaultValue={defaultValue}
					value={stateValue}
					disabled={isDisabled}
					onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
						handleOnChange(e.target.value);
					}}
					onBlur={handleOnBlur}
					onFocus={handleFocus}
					required={required}
					className={`${inputBaseStyle} ${
						Icon === null || Icon === undefined
							? ''
							: isLeadingIcon()
							? 'pl-10'
							: 'pr-10'
					} ${size === 'normal' ? 'h-[42px]' : 'h-8'} 
					${inputClassName}`}
					placeholder={placeholder}
					ref={forwardedRef}
					autoComplete={isAutoComplete ? 'on' : 'off'}
					min={min}
				/>
				{passwordHideShow && (
					<div
						className="absolute inset-y-0 right-0 flex items-center pr-3"
						onClick={() => setShowPassword(!showPassword)}
					>
						{showPassword ? (
							<EyeIcon className="w-5 h-5 text-gray-500" />
						) : (
							<EyeSlashIcon className="w-5 h-5 text-gray-500" />
						)}
					</div>
				)}
			</div>
			{helpText && (
				<p className="mt-2 text-sm text-gray-500" id={`${id}-description`}>
					{helpText}
				</p>
			)}
			{errorMessage && (
				<p
					className="flex items-center mt-2 text-sm text-red-600"
					id={`${id}-error`}
				>
					{errorWithIcon && (
						<InformationCircleIcon height={16} className="mr-1" />
					)}
					{errorMessage}
				</p>
			)}
		</div>
	);
};

export default Input;
