import CreateNewProjectImage from 'assets/images/create-new-project.png';
import OpenDemoProjectImage from 'assets/images/open-demo-project.png';
import OpenProjectLibraryImage from 'assets/images/open-project-library.png';
import Text from 'components/atoms/Text';
import DashboardMainButton from 'components/molecules/DashboardMainButton';
import DashboardActiveSearches from 'components/organisms/DashboardActiveSearches';
import DashboardRecentProjects from 'components/organisms/DashboardRecentProjects';
import Layout from 'components/organisms/Layout';
import type { NextPage } from 'next';
import { useRouter } from 'next/router';
import LogoNgeneSvg from 'public/logo-ngene.svg';

const Dashboard: NextPage = () => {
	const router = useRouter();
	const onCreateNewProject = () => {
		router.push('/project/new');
	};
	const onOpenDemoProject = () => {
		router.push('/project/demo');
	};
	const onOpenProjectLibrary = () => {
		router.push('/project/open');
	};

	return (
		<Layout showUsername>
			<div className="flex flex-col w-full h-full p-4 grow">
				<div className="flex relative basis-3/4 bg-[#F9FAFB] justify-between items-center">
					<div className="flex w-full mr-5 xl:mr-20" />
					<div className="flex flex-col">
						<div className="flex justify-center">
							<LogoNgeneSvg
								className="scale-75 lg:scale-100"
								width={225}
								height={180}
							/>
						</div>
						<Text
							className="flex self-center my-4 text-xl lg:text-3xl"
							color="text-gray-900"
						>
							What would you like to do?
						</Text>
						<div className="flex justify-between mt-4">
							<DashboardMainButton
								image={CreateNewProjectImage}
								title="Create New Project"
								onClick={onCreateNewProject}
							/>
							<DashboardMainButton
								image={OpenDemoProjectImage}
								title="Open Demo Project"
								onClick={onOpenDemoProject}
							/>
							<DashboardMainButton
								image={OpenProjectLibraryImage}
								title="Open Project Library"
								onClick={onOpenProjectLibrary}
							/>
						</div>
					</div>
					<DashboardActiveSearches />
				</div>
				<DashboardRecentProjects />
			</div>
		</Layout>
	);
};

export default Dashboard;
