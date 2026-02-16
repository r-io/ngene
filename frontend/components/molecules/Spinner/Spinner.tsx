import IconImage from 'components/molecules/IconImage';
import loadingCircleIcon from 'public/loading-circle-icon.svg';
import React from 'react';

const Spinner: React.FC = () => {
	return (
		<div className="absolute z-10 flex p-1 top-20 left-10">
			<div className="p-3 bg-white rounded drop-shadow">
				<IconImage
					className="animate-spin stroke-gray-700 fill-gray-700"
					icon={loadingCircleIcon}
					iconSize={20}
				/>
			</div>
		</div>
	);
};

export default Spinner;
