import DesignMatrixCard from 'components/molecules/DesignMatrixCard';
import React from 'react';

export interface IImportDesignOpenFromLibrary {
	DesignMatrixDummyData: {
		id: number;
		description: string;
		status: string;
	}[];
	activeCard: string | null;
	onCardClick: (card: string) => void;
}

const ImportDesignOpenFromLibrary: React.FC<IImportDesignOpenFromLibrary> = ({
	DesignMatrixDummyData,
	activeCard,
	onCardClick,
}) => {
	return (
		<div className="h-96 w-max-[860px] bg-[#F9FAFB] py-8 grow flex flex-row flex-wrap gap-x-2 gap-y-4 rounded-lg mx-4 px-7 justify-center md:justify-start overflow-y-auto">
			{DesignMatrixDummyData.map((experiment) => (
				<DesignMatrixCard
					key={experiment.id}
					status={experiment.status}
					description={experiment.description}
					activeCard={activeCard}
					handleCardClick={onCardClick}
					id={experiment.id.toString()}
				/>
			))}
		</div>
	);
};

export default ImportDesignOpenFromLibrary;
