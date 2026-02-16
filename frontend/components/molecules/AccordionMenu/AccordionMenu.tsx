import Accordion from 'components/molecules/Accordion';
import ButtonTag from 'components/molecules/ButtonTag';
import ToggleMenu from 'components/molecules/ToggleMenu';
import React, { useEffect, useState } from 'react';

export interface IAccordionMenuItem {
	id: number;
	name: string;
	default: boolean;
	parent: number;
}

export type IAccordionTabItem = IAccordionMenuItem;

export interface IAccordionMenu {
	className?: string;
	id: number;
	items: IAccordionMenuItem[];
	tabs: IAccordionTabItem[];
	title: string;
	onChange: (id: number, items: number[]) => void;
}

const AccordionMenu: React.FC<IAccordionMenu> = ({
	className,
	id,
	items,
	tabs,
	title,
	onChange,
}) => {
	const [defaultedTabs, setDefaultedTabs] = useState(false);
	const [defaultedItems, setDefaultedItems] = useState(false);
	const [selectedTab, setSelectedTab] = useState<number | null>(null);
	const [selectedItems, setSelectedItems] = useState<number[]>([]);
	const getLinkId = (name: string) => {
		return `${id}-${name.replaceAll(' ', '-').toLowerCase()}`;
	};

	const handleChangeTabValue = (itemId: number) => {
		if (selectedTab !== itemId) {
			onChange(id, [...tabs.map((tab) => tab.id), ...selectedItems]);
			setSelectedTab(itemId);
		}
	};

	const handleChangeItemValue = (itemId: number, value: boolean) => {
		const newItems = [...selectedItems];
		if (value && !selectedItems.includes(itemId)) {
			newItems.push(itemId);
		} else if (!value && selectedItems.includes(itemId)) {
			newItems.splice(newItems.indexOf(itemId), 1);
		}
		setSelectedItems(newItems);
		onChange(id, [...tabs.map((tab) => tab.id), ...newItems]);
	};

	useEffect(() => {
		if (!defaultedItems && items.length) {
			setDefaultedItems(true);
			setSelectedItems(
				items.filter((item) => item.default).map((item) => item.id)
			);
		}
	}, [items, defaultedItems]);

	useEffect(() => {
		if (!defaultedTabs && tabs.length) {
			setDefaultedTabs(true);
			const filteredTabs = tabs.filter((tab) => tab.default);
			if (filteredTabs.length) {
				setSelectedTab(filteredTabs[0].id);
			}
		}
	}, [tabs, defaultedTabs]);

	return (
		<Accordion className={className} title={title}>
			{tabs.length > 0 && (
				<div className="flex bg-gray-100 p-2 border-b">
					{tabs.map((tab) => (
						<ButtonTag
							key={tab.id}
							id={tab.id}
							title={tab.name}
							value={selectedTab === tab.id}
							onChange={handleChangeTabValue}
						/>
					))}
				</div>
			)}
			{items
				.filter((item) => {
					if (!selectedTab) {
						return true;
					}
					return item.parent === selectedTab || item.parent === tabs[0].parent;
				})
				.map((item) => (
					<ToggleMenu
						key={item.id}
						id={item.id}
						linkId={getLinkId(item.name)}
						title={item.name}
						value={selectedItems.includes(item.id)}
						onChange={handleChangeItemValue}
					/>
				))}
		</Accordion>
	);
};

export default AccordionMenu;
