import { PlusCircleIcon } from '@heroicons/react/24/outline';
import {
	ChevronLeftIcon,
	ChevronRightIcon,
	XMarkIcon,
} from '@heroicons/react/24/solid';
import React, { ReactNode } from 'react';

export interface IButton {
	type?: 'primary' | 'secondary' | 'tertiary' | 'custom' | 'license';
	size?: 'xxs' | 'xs' | 'sm' | 'md' | 'lg' | 'xl';
	height?: number | null;
	width?: number | null;
	position?: 'relative' | 'absolute';
	onClick?: () => void;
	isDisabled?: boolean;
	isSubmit?: boolean;
	navigate?: 'default' | 'next' | 'previous';
	xIcon?: boolean;
	addIcon?: boolean;
	children?: ReactNode;
	className?: string;
	isSelected?: boolean;
}

const Button: React.FC<IButton> = ({
	type = 'primary',
	size = 'md',
	height,
	width,
	navigate = 'default',
	position = 'relative',
	xIcon = false,
	addIcon = false,
	isDisabled = false,
	isSubmit = false,
	className = '',
	onClick,
	children,
	isSelected = false,
}) => {
	const heightStyle = height ? { height } : {};
	const widthStyle = width ? { width } : {};

	const btnSizes = {
		xxs: 'px-0 py-0 text-xs',
		xs: 'px-2 py-1 text-xs',
		sm: 'px-6 py-2 text-sm',
		md: 'px-3 py-2 text-sm',
		lg: 'px-4 py-2 text-sm',
		xl: 'px-8 py-2 text-xl',
	};

	const iconSize = {
		xxs: 'h-0 mr-0',
		xs: 'h-4 mr-1',
		sm: 'h-5 mr-2',
		md: 'h-5 mr-2',
		lg: 'h-6 mr-3',
		xl: 'h-7 mr-3',
	};

	const buttonDefault = {
		primary:
			'flex justify-center items-center p-4 rounded-full bg-primary text-white border border-primary',
		secondary:
			'flex justify-center items-center p-4 rounded-full bg-white text-primary border border-primary',
		tertiary:
			'flex justify-center items-center relative bg-transparent font-bold text-red-400 px-0 border-primary',
		custom: 'flex justify-center items-center',
		license: `flex justify-center items-center p-4 rounded-full w-40 ${
			isSelected ? 'bg-[#F9FAFB] text-gray-900' : 'text-gray-600 bg-gray-800'
		} uppercase`,
	};

	const buttonHover = {
		primary: 'hover:bg-primary-700 hover:border-primary-700 hover:text-white',
		secondary: 'hover:border-primary-800 hover:text-primary-800',
		tertiary: 'hover:border-transparent hover:text-primary-800',
		custom: '',
		license: 'hover:text-white hover:bg-gray-500',
	};

	const buttonActive = {
		primary:
			'active:bg-primary-800 active:border-primary-800 active:text-white',
		secondary: 'active:border-border-primary-900 active:text-primary-900',
		tertiary:
			'active:border-transparent active:text-primary-600 active:border-transparent',
		custom: '',
		license: 'active:bg-gray-700',
	};

	const buttonDisabled = {
		primary: 'disabled:bg-gray disabled:text-white',
		secondary: 'disabled:border-secondary-50 disabled:text-secondary-100',
		tertiary: 'disabled:border-transparent disabled:text-secondary-50',
		custom: '',
		license: '',
	};

	return (
		<button
			type={isSubmit ? 'submit' : 'button'}
			className={`
			${btnSizes[size]}
			${buttonDefault[type]}
			${buttonHover[type]}
			${buttonActive[type]}
			${buttonDisabled[type]}
			${position}
			${className}
			`}
			onClick={onClick}
			disabled={isDisabled}
			style={{ ...heightStyle, ...widthStyle }}
		>
			{navigate === 'previous' && (
				<ChevronLeftIcon className={'h-4 w-4 mr-1'} />
			)}
			{addIcon && <PlusCircleIcon className="w-6 h-6 mr-1" />}
			{xIcon && <XMarkIcon className={iconSize[size]} />}
			{children}
			{navigate === 'next' && <ChevronRightIcon className={'h-4 w-4 ml-1'} />}
		</button>
	);
};

export default Button;
