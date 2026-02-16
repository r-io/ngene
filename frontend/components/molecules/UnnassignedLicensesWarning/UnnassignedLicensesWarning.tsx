import Text from 'components/atoms/Text';
import IconImage from 'components/molecules/IconImage';
import flagIcon from 'public/flag-icon.svg';
import React from 'react';
interface IUnnassignedLicensesWarning {
	total: number;
}

const UnnassignedLicensesWarning: React.FC<IUnnassignedLicensesWarning> = ({
	total,
}) => {
	return (
		<section>
			<div
				className={
					'm-auto p-2 bg-white rounded-md inline-block shadow-lg border mb-8'
				}
			>
				<div className="flex border p-2 border-solid border-primary-250 bg-[#F9F9FA] items-center">
					<IconImage
						className={'!h-8 !w-8 stroke-black stroke-[32]'}
						icon={flagIcon}
						iconSize={48}
					/>
					<Text className="m-0 text-sm">
						You have one or more unassigned licences, please press Edit to
						assign them to yourself or others.
					</Text>
				</div>
			</div>
		</section>
	);
};

export default UnnassignedLicensesWarning;
