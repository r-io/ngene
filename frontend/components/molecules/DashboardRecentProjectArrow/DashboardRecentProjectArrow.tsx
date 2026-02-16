import 'slick-carousel/slick/slick.css';
import 'slick-carousel/slick/slick-theme.css';

import {
	ChevronDoubleLeftIcon,
	ChevronDoubleRightIcon,
} from '@heroicons/react/24/outline';

import IconButton from 'components/molecules/IconButton';
import React from 'react';

export interface IDashboardRecentProjectArrow {
	onClick: () => void;
	type: 'left' | 'right';
}

const DashboardRecentProjectArrow: React.FC<IDashboardRecentProjectArrow> = ({
	type,
	onClick,
}) => {
	const iconButtonClassName = type === 'left' ? 'left-0' : 'right-0';

	return (
		<IconButton
			icon={type === 'left' ? ChevronDoubleLeftIcon : ChevronDoubleRightIcon}
			className={`z-10 top-[50%] bg-white rounded border-0 drop-shadow mx-0 ${iconButtonClassName}`}
			iconClass="stroke-black text-black m-2"
			position="absolute"
			type="secondary"
			iconSize={18}
			onClick={onClick}
		/>
	);
};

export default DashboardRecentProjectArrow;
