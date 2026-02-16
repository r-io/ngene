import { MinusIcon, PlusIcon } from '@heroicons/react/24/solid';
import Tag from 'components/atoms/Tag';
import Text from 'components/atoms/Text';
import IconImage from 'components/molecules/IconImage';
import React, { ReactNode } from 'react';
import Collapsible from 'react-collapsible';

export interface IAccordion {
	className?: string;
	children: ReactNode;
	tag?: string;
	title: string;
}

const Accordion: React.FC<IAccordion> = ({
	className,
	children,
	tag,
	title,
}) => {
	const triggerComponent = (isOpened: boolean) => (
		<div className={`flex justify-between py-2 px-3 ${className}`}>
			<div className="flex items-center">
				<IconImage
					className="text-gray-300 stroke-gray-300"
					icon={isOpened ? MinusIcon : PlusIcon}
					iconSize={20}
				/>
				<Text className="ml-1 text-xs" type="bold" color="text-gray-900">
					{title}
				</Text>
			</div>
			{tag && <Tag title={tag} />}
		</div>
	);

	return (
		<Collapsible
			transitionTime={200}
			trigger={triggerComponent(false)}
			triggerWhenOpen={triggerComponent(true)}
			open={true}
		>
			{children}
		</Collapsible>
	);
};

export default Accordion;
