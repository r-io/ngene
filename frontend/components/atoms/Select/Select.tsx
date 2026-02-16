import { Listbox, Transition } from '@headlessui/react';
import { ChevronDownIcon, ChevronUpIcon } from '@heroicons/react/24/solid';
import React, { Fragment, useEffect, useState } from 'react';

export interface ISelect {
	label?: string;
	id?: string;
	options: {
		id?: string;
		value?: string;
		label: string;
	}[];
	selected?: string;
	onChange?: (item: string) => void;
	placeholder?: string;
	className?: string;
	size?: 'normal' | 'small';
	required?: boolean;
	rounded?: boolean;
	isDisabled?: boolean;
	maxNumberToScroll?: number;
}

const Select: React.FC<ISelect> = ({
	label,
	options,
	selected: defaultSelected,
	onChange,
	placeholder = '',
	className = '',
	size = 'normal',
	required = false,
	rounded = false,
	isDisabled = false,
	maxNumberToScroll = 5,
}) => {
	const [selected, setSelected] = useState(defaultSelected);

	const NUMBER_TO_SCROLL = maxNumberToScroll;
	let scrollHeightStyle = 'max-h-72';

	if (maxNumberToScroll) {
		switch (maxNumberToScroll) {
			case 2:
				scrollHeightStyle = 'max-h-24';
				break;
			case 3:
				scrollHeightStyle = 'max-h-36';
				break;
			case 4:
				scrollHeightStyle = 'max-h-48';
				break;
			case 5:
				scrollHeightStyle = 'max-h-60';
				break;
			default:
				scrollHeightStyle = 'max-h-72';
		}
	}

	useEffect(() => {
		setSelected(defaultSelected);
	}, [defaultSelected]);

	const handleOnSelect = (item: string) => {
		setSelected(item);
		onChange?.(item);
	};

	return (
		<Listbox value={selected} onChange={handleOnSelect} disabled={isDisabled}>
			{({ open }) => (
				<div>
					<Listbox.Label className="text-sm font-bold tracking-normal font-inter text-[#111928]">
						{label} {required && <span className="text-red">*</span>}
					</Listbox.Label>
					<div className={`relative ${className}`}>
						<Listbox.Button
							className={`
							${size === 'normal' ? 'h-[42px] py-3.5' : 'h-8 py-0'}
							border
							${
								open
									? ' border-primary border-b-0 drop-shadow-lg rounded-t-md'
									: 'border-gray-300 rounded-md'
							}
							${rounded && `${open ? 'rounded-t-md' : 'rounded-md'}`}
							bg-white relative w-full px-4 text-left cursor-pointer focus:outline-none sm:text-sm min-w-[100px] disabled:cursor-not-allowed`}
						>
							<div className="flex">
								<span className="flex-1 block truncate">
									{options &&
										options.filter((option) => option.label === selected)[0]
											?.label}
								</span>
								<span className="flex items-center pointer-events-none">
									{open ? (
										<ChevronUpIcon
											className="w-5 h-5 text-primary"
											aria-hidden="true"
										/>
									) : (
										<ChevronDownIcon
											className="w-5 h-5 text-secondary"
											aria-hidden="true"
										/>
									)}
								</span>
							</div>

							{open && (
								<div className="absolute bottom-0 left-0 w-full px-4">
									<div className="h-0 border-t-[0.25px] border-primary w-full" />
								</div>
							)}
						</Listbox.Button>

						<Transition
							show={open}
							as={Fragment}
							leave="transition ease-in duration-100"
							leaveFrom="opacity-100"
							leaveTo="opacity-0"
						>
							<Listbox.Options
								static
								className={`absolute z-20 w-full py-2 text-base bg-white border border-t-0 cursor-pointer sm:text-sm border-primary drop-shadow-lg rounded-b-md ${
									options.length > NUMBER_TO_SCROLL
										? `overflow-y-auto ${scrollHeightStyle}` // Add scrollable behavior
										: ''
								}`}
							>
								{options.map((option, idx) => (
									<Listbox.Option
										key={idx}
										className={
											'text-secondary select-none py-3 px-4 cursor-pointer'
										}
										value={option.label}
									>
										<span className={'font-normal block truncate'}>
											{option.label}
										</span>
									</Listbox.Option>
								))}
							</Listbox.Options>
						</Transition>
					</div>
				</div>
			)}
		</Listbox>
	);
};

export default Select;
