import React, { useEffect, useState } from 'react';

export interface ITextareaInput {
	id?: string;
	placeholder?: string;
	label?: string;
	onChange: (item: string) => void;
	value: number | string;
	defaultValue?: number | string;
	helpText?: string;
	required?: boolean;
	errorMessage?: string;
	cornerHint?: string;
	isDisabled?: boolean;
	className?: string;
	rows?: number;
	cols?: number;
	resize?: boolean;
}

const TextareaInput: React.FC<ITextareaInput> = ({
	label,
	placeholder,
	id,
	value,
	defaultValue,
	onChange,
	helpText,
	required = false,
	errorMessage,
	cornerHint,
	isDisabled = false,
	className = '',
	rows = 2,
	cols = 1,
	resize = true,
}) => {
	const [stateValue, setValue] = useState(value);
	useEffect(() => {
		setValue(value);
	}, [value]);

	const handleOnChange = (val: string) => {
		setValue(val);
		onChange(val);
	};

	const inputBaseStyle = errorMessage
		? 'py-3 block w-full border-red-300 focus:ring-red-500 focus:border-red-500 sm:text-sm rounded text-primary placeholder-red-300 focus:outline-none'
		: 'py-3 block w-full border-gray-300 rounded focus:ring-[#4BC6DE] focus:border-[#4BC6DE] rounded-md text-[#6B7280] focus:text-black  disabled:cursor-not-allowed';

	return (
		<div className={`${className}`}>
			{label && (
				<div className={cornerHint && 'flex justify-between'}>
					<label
						htmlFor={id}
						className="block text-sm font-bold tracking-normal font-inter text-[#111928]"
					>
						{label} {required && <span className="text-red">*</span>}
					</label>
					{cornerHint && (
						<span className="text-sm text-gray-500" id="email-optional">
							{cornerHint}
						</span>
					)}
				</div>
			)}
			<div className={'mt-1 relative rounded-md shadow-sm'}>
				<textarea
					name={id}
					id={id}
					defaultValue={defaultValue}
					value={stateValue}
					disabled={isDisabled}
					onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => {
						handleOnChange(e.target.value);
					}}
					required={required}
					className={`${inputBaseStyle} ${!resize && 'resize-none'}`}
					placeholder={placeholder}
					rows={rows}
					cols={cols}
				/>
			</div>
			{helpText && (
				<p className="mt-2 text-sm text-gray-500" id={`${id}-description`}>
					{helpText}
				</p>
			)}
			{errorMessage && (
				<p className="mt-2 text-sm text-red-600" id="email-error">
					{errorMessage}
				</p>
			)}
		</div>
	);
};

export default TextareaInput;
