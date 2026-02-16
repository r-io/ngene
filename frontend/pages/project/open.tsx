import RecentProjectItem from 'components/molecules/RecentProjectItem';
import Spinner from 'components/molecules/Spinner';
import Layout from 'components/organisms/Layout';
import { useEffect, useState } from 'react';
import { useDispatch } from 'react-redux';
import { useGetProjectsQuery } from 'redux/api/projectAPI';
import { loadLastOpenedFromLocalStorage } from 'redux/slices/projectSlice';

const Open = () => {
	const [sorting, setSorting] = useState<'desc' | 'asc'>('desc');
	const { data: projects, isLoading, refetch } = useGetProjectsQuery(sorting);
	const dispatch = useDispatch();

	useEffect(() => {
		dispatch(loadLastOpenedFromLocalStorage());
		// eslint-disable-next-line
	}, []);

	const toggleSorting = () => {
		setSorting((prev) => (prev === 'desc' ? 'asc' : 'desc'));
	};
	return (
		<Layout>
			<div className="flex flex-col w-full h-full grow">
				{isLoading && <Spinner />}

				<div className="flex justify-center w-full h-full align-top bg-gray-200 overflow-y-scroll">
					<div className="flex flex-col w-full mx-52">
						<div className="flex mt-4 mb-6 text-lg font-thin text-gray-900">
							<p>PROJECT LIBRARY</p>
							<p className="ml-auto text-[#6B7280]">
								Arrange by:{' '}
								<span
									className="font-bold cursor-pointer"
									onClick={() => toggleSorting()}
									role="button"
									tabIndex={0}
								>
									Date{' '}
									<span className="text-xs">
										{sorting === 'desc' ? '▼' : '▲'}
									</span>
								</span>
							</p>
						</div>
						<div className="grid grid-cols-3 gap-1">
							{projects?.map((project) => (
								<div className='pb-5'
								key={project.id}
								>
								<RecentProjectItem
									key={project.id}
									project={project}
									onRefetch={refetch}
								/>
								</div>
							))}
						</div>
					</div>
				</div>
			</div>
		</Layout>
	);
};

export default Open;
