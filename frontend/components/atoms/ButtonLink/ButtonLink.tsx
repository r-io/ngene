import React, { ReactNode } from 'react';
import {
	ChevronRightIcon,
	ChevronLeftIcon,
	XMarkIcon,
} from '@heroicons/react/24/solid';
import Link from 'next/link';

export interface IButton {
	style?: 'primary' | 'secondary' | 'tertiary';
	size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
	height?: number | null;
	width?: number | null;
	href: string;
	isDisabled?: boolean;
	isSubmit?: boolean;
	navigate?: 'default' | 'next' | 'previous';
	xIcon?: boolean;
	children?: ReactNode;
	className?: string;
}

const Button: React.FC<IButton> = ({
	style = 'primary',
	size = 'md',
	height,
	width,
	navigate = 'default',
	xIcon = false,
	className = '',
	href,
	children,
}) => {
	const heightStyle = height ? { height } : {};
	const widthStyle = width ? { width } : {};

	const btnSizes = {
		xs: 'px-2 py-1 text-xs',
		sm: 'px-6 py-2 text-sm',
		md: 'px-3 py-2 text-sm',
		lg: 'px-4 py-3 text-sm',
		xl: 'px-8 py-2 text-xl',
	};

	const iconSize = {
		xs: 'h-4 mr-1',
		sm: 'h-5 mr-2',
		md: 'h-5 mr-2',
		lg: 'h-6 mr-3',
		xl: 'h-7 mr-3',
	};

	const buttonDefault = {
		primary:
			'flex justify-center items-center relative p-4 rounded-[5px] bg-primary text-white border border-primary',
		secondary:
			'flex justify-center items-center relative p-4 rounded-[5px] bg-white text-primary border border-primary',
		tertiary:
			'flex justify-center items-center relative bg-transparent text-primary border-b px-0 border-primary',
	};

	const buttonHover = {
		primary: 'hover:bg-primary-800 hover:border-primary-800 hover:text-primary',
		secondary: 'hover:border-primary-800 hover:text-primary-800',
		tertiary: 'hover:border-transparent hover:text-primary-800',
	};

	const buttonActive = {
		primary: 'active:bg-[#ffd898] active:border-[#ffd898] active:text-primary',
		secondary: 'active:border-[#ffd898] active:text-[#ffd898]',
		tertiary:
			'active:border-transparent active:text-primary-600 active:border-transparent',
	};

	const buttonDisabled = {
		primary:
			'disabled:bg-white disabled:border disabled:border-secondary-50 disabled:text-secondary-50',
		secondary: 'disabled:border-secondary-50 disabled:text-secondary-50',
		tertiary: 'disabled:border-transparent disabled:text-secondary-50',
	};

	return (
		<Link href={href} style={{ ...heightStyle, ...widthStyle }}>
			<div
				className={`
					cursor-pointer
					${btnSizes[size]}
					${buttonDefault[style]}
					${buttonHover[style]}
					${buttonActive[style]}
					${buttonDisabled[style]}
					${className}
					`}
			>
				{navigate === 'previous' && (
					<ChevronLeftIcon className={'h-5 w-5 mr-1'} />
				)}
				{xIcon && <XMarkIcon className={iconSize[size]} />}
				{children}
				{navigate === 'next' && <ChevronRightIcon className={'h-5 w-5 ml-1'} />}
			</div>
		</Link>
	);
};

export default Button;
