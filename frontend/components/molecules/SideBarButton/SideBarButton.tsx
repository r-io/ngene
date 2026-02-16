import React, { ReactNode } from 'react';

export interface ISideBarButton {
	onClick: (experiment: number) => void;
	children?: ReactNode;
	className?: string;
	id: number;
	ignoreHover?: boolean;
	ignoreBorder?: boolean;
}

const SideBarButton: React.FC<ISideBarButton> = ({
	className = '',
	onClick,
	children,
	id,
	ignoreHover,
	ignoreBorder,
}) => {
	const handleClick = () => {
		onClick(id);
	};

	return (
		<button
			type="button"
			className={`
				px-3 py-2 text-sm
				flex justify-center items-center relative
				text-primary border-gray-800 w-full
				${ignoreBorder ? '' : 'border-b'}
				${
					ignoreHover
						? ''
						: 'hover:bg-primary  hover:text-primary-800 active:text-white active:bg-primary-800'
				}
				disabled:border-transparent disabled:text-secondary-50
				group/sidemenu
				${className}
			`}
			onClick={() => handleClick()}
		>
			{children}
		</button>
	);
};

export default SideBarButton;
