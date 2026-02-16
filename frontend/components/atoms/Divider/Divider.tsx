import React from 'react';

interface IDivider {
	className?: string;
}

const Divider: React.FC<IDivider> = ({ className = '' }) => {
	return (
		<div className="flex items-center w-full">
			<div className={`${className} w-full border-t`} />
		</div>
	);
};

export default Divider;
