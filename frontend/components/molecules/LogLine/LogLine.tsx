import { ExclamationTriangleIcon } from '@heroicons/react/24/outline';
import Text from 'components/atoms/Text';
import IconImage from 'components/molecules/IconImage';
import React from 'react';

export interface ILogLine {
	text: string;
	status?: string;
}

const LogLine: React.FC<ILogLine> = ({ text = '', status }) => {
	const newText = text.split('\n').map((str) => (
		<Text
			className="flex text-xs"
			color="text-black"
			key={Math.random().toString()}
		>
			{str}
		</Text>
	));

	return (
		<div className="flex">
			<div className="flex min-w-[2rem] items-start justify-center mr-1">
				{status === 'Error' && (
					<IconImage
						className="stroke-primary stroke-2"
						icon={ExclamationTriangleIcon}
						iconSize={15}
					/>
				)}
			</div>
			<div className="flex flex-col">{newText}</div>
		</div>
	);
};

export default LogLine;
