import React from 'react';

export interface ITag {
	className?: string;
	title: string;
}

const Tag: React.FC<ITag> = ({ className, title }) => {
	return (
		<div className={`flex border border-primary rounded p-1 ${className}`}>
			<p className="text-primary text-xs">{title}</p>
		</div>
	);
};

export default Tag;
