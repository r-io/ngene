import Button from 'components/atoms/Button';
import Text from 'components/atoms/Text';
import React, { ReactNode } from 'react';

interface IExperimentResultsTableContainer {
	children: ReactNode;
	className?: string;
	title: string;
	subtitle?: string;
	link?: string;
	linkId?: string;
	onClickLink?: () => void;
	// onChangeToggle: () => void;
}

const ExperimentResultsTableContainer: React.FC<
	IExperimentResultsTableContainer
> = ({
	children,
	className,
	title,
	subtitle,
	link,
	linkId,
	onClickLink,
	// onChangeToggle,
}) => {
	// CHOIC-407 hide for now, later might be implemented;
	// const [viewGraph, setViewGraph] = useState(false);

	const titleClassName = link
		? 'text-gray-900 border-r-2 border-gray-900 pr-2'
		: 'text-gray-900';

	// const handleChangeViewGraph = (value: boolean) => {
	// 	setViewGraph(value);
	// 	onChangeToggle();
	// };

	return (
		<div
			id={linkId}
			className={`flex flex-col rounded bg-white drop-shadow p-5 ${className}`}
		>
			<div className="flex items-center justify-between">
				<div className="flex items-center">
					<Text type="bold" color={titleClassName}>
						{title}
					</Text>
					{subtitle && (
						<Text
							type="bold"
							className="px-2 border-r-2 border-gray-900"
							color="text-gray-900"
						>
							{subtitle}
						</Text>
					)}
					{link && (
						<Button
							className="ml-2"
							type="tertiary"
							onClick={onClickLink}
							size="xxs"
						>
							<Text className="text-base" color="text-primary">
								<span className="first-letter:uppercase text-left">
									{link.toLowerCase()}
								</span>
							</Text>
						</Button>
					)}
				</div>
				{/* <div className="flex items-center">
					<ToggleButton onChange={handleChangeViewGraph} value={viewGraph} />
					<Button
						type="tertiary"
						onClick={() => handleChangeViewGraph(!viewGraph)}
					>
						<Text type="bold" color="text-primary ml-2 text-base">
							View Graph
						</Text>
					</Button>
				</div> */}
			</div>
			<div className="flex flex-col overflow-x-auto">{children}</div>
		</div>
	);
};

export default ExperimentResultsTableContainer;
