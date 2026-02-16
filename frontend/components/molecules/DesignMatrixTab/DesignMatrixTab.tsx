import React from 'react';

export interface DesignMatrixTabProps {
	className?: string;
	children: React.ReactNode;
	onClick?: () => void;
	active?: boolean;
}

const DesignMatrixTab: React.FC<DesignMatrixTabProps> = ({
	children,
	active = false,
	onClick,
	className = '',
}) => {
	return (
		<button
			onClick={onClick}
			type="button"
			className={`flex justify-center items-center px-2 pb-2 bg-transparent cursor-pointer font-inter text-sm font-semibold tracking-normal
					${active ? 'text-primary border-b-2 border-primary' : 'text-gray-400'}
					${className}`}
		>
			{children}
		</button>
	);
};

export default DesignMatrixTab;
