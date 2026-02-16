import React, { ReactNode, useState } from 'react';
import Collapsible from 'react-collapsible';

export interface ICollapsibleMenu {
	className?: string;
	children: ReactNode;
	trigger: JSX.Element;
	onMouseEnter?: () => void;
	onMouseLeave?: () => void;
	isAutomaticOpen?: boolean;
	isAutomaticClose?: boolean;
}

const CollapsibleMenu: React.FC<ICollapsibleMenu> = ({
	className = '',
	children,
	trigger,
	onMouseEnter,
	onMouseLeave,
	isAutomaticOpen = false,
	isAutomaticClose = false,
}) => {
	const [isOpen, setIsOpen] = useState(false);
	const [timeoutId, setTimeoutId] = useState<NodeJS.Timeout>();

	const handleMouseEnter = () => {
		if (isAutomaticOpen || isAutomaticClose) {
			clearTimeout(timeoutId);
			if (onMouseEnter) {
				onMouseEnter();
			}
		}
	};

	const handleMouseLeave = () => {
		if (isAutomaticClose) {
			const timeoutId = setTimeout(() => {
				setIsOpen(false);
			}, 1000);
			setTimeoutId(timeoutId);
			if (onMouseLeave) {
				onMouseLeave();
			}
		}
	};

	const handleMouseDown = () => {
		setTimeout(() => {
			document.removeEventListener('mousedown', handleMouseDown);
			setIsOpen(false);
		}, 200);
	};

	const handleOpen = () => {
		document.addEventListener('mousedown', handleMouseDown);
		setIsOpen(true);
	};

	return (
		<div
			className={`flex items-center ${className}`}
			onMouseEnter={handleMouseEnter}
			onMouseLeave={handleMouseLeave}
		>
			<Collapsible
				openedClassName="flex relative relative items-center group/collapsible open"
				contentHiddenWhenClosed
				trigger={trigger}
				onTriggerOpening={handleOpen}
				open={isOpen}
			>
				{children}
			</Collapsible>
		</div>
	);
};

export default CollapsibleMenu;
