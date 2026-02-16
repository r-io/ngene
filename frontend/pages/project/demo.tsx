import DemoProjectItem from 'components/molecules/DemoProjectItem';
import Spinner from 'components/molecules/Spinner';
import Layout from 'components/organisms/Layout';
import { useEffect, useState } from 'react';
import { useGetMarkedAsDemoProjectsMutation } from 'redux/api/demoProjectAPI';

const Demo = () => {
	const [sorting, setSorting] = useState<'desc' | 'asc'>('desc');
	const [getDemoProjects, { data:projects, isLoading }] = useGetMarkedAsDemoProjectsMutation();

	useEffect(()=>{
		getDemoProjects({});
	},[])

	const toggleSorting = () => {
		setSorting((prev) => (prev === 'desc' ? 'asc' : 'desc'));
	};
	return (
		<Layout projectName="">
			<div className="flex flex-col w-full h-full grow">
				{isLoading && <Spinner />}

				<div className="flex justify-center w-full h-full align-top bg-gray-200">
					<div className="flex flex-col w-full mx-52">
						<div className="flex mt-4 mb-6 text-lg font-thin text-gray-900">
							<p>DEMO PROJECTS</p>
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
								<DemoProjectItem key={project.id} project={project} />
							))}
						</div>
					</div>
				</div>
			</div>
		</Layout>
	);
};

export default Demo;
