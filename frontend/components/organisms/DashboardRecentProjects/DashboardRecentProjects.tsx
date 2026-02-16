import 'keen-slider/keen-slider.min.css';

import Text from 'components/atoms/Text';
import DashboardRecentProjectArrow from 'components/molecules/DashboardRecentProjectArrow';
import RecentProjectItem from 'components/molecules/RecentProjectItem';
import { useKeenSlider } from 'keen-slider/react';
import React, { useEffect } from 'react';
import { useDispatch } from 'react-redux';
import { useGetProjectsQuery } from 'redux/api/projectAPI';
import { loadLastOpenedFromLocalStorage } from 'redux/slices/projectSlice';

const DashboardActiveSearches: React.FC = () => {
	const { data: projects, refetch } = useGetProjectsQuery();
	const dispatch = useDispatch();

	useEffect(() => {
		dispatch(loadLastOpenedFromLocalStorage());
		// eslint-disable-next-line
	}, []);

	const [sliderRef, instanceRef] = useKeenSlider<HTMLDivElement>({
		loop: false,
		slides: {
			perView: 5,
		},
	});

	return (
		<div className="flex flex-col basis-1/4 border border-gray-300 bg-[#F4F5F7]">
			<div className="flex px-2 pt-4">
				<Text
					className="flex pb-2 pl-4 font-thin border-b border-gray-300 grow"
					color="text-gray-900"
				>
					RECENT PROJECTS
				</Text>
			</div>
			<div ref={sliderRef} className="keen-slider relative">
				{projects?.map((project) => (
					<div className="h-60 keen-slider__slide min-w-max" key={project.id}>
						<RecentProjectItem
							key={project.id}
							project={project}
							onRefetch={refetch}
						/>
					</div>
				))}
				<DashboardRecentProjectArrow
					type="left"
					onClick={() => instanceRef.current?.prev()}
				/>
				<DashboardRecentProjectArrow
					type="right"
					onClick={() => instanceRef.current?.next()}
				/>
			</div>
		</div>
	);
};

export default DashboardActiveSearches;
