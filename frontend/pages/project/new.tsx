import NameDialog from 'components/molecules/NameDialog';
import Spinner from 'components/molecules/Spinner';
import Layout from 'components/organisms/Layout';
import { useRouter } from 'next/router';
import { useEffect } from 'react';
import { useCreateProjectMutation } from 'redux/api/projectAPI';
import { useAppSelector } from 'redux/hooks';

const New = () => {
	const user = useAppSelector((state) => state.user);
	const [createProject, { data, error, isLoading, isSuccess }] =
		useCreateProjectMutation();
	const router = useRouter();

	useEffect(() => {
		if (isSuccess && data) {
			router.push({
				pathname: `/project/${data.id}/options`,
			});
		}
	}, [data, isSuccess, router]);

	const handleSubmit = (name: string) => {
		createProject({
			name,
			users: user.id ? [user.id] : [],
		});
	};

	const handleClickClose = () => {
		router.back();
	};

	return (
		<Layout projectName="">
			<div className="flex flex-col w-full h-full grow">
				{isLoading && <Spinner />}
				<div className="flex items-center justify-center bg-gray-200 grow">
					<NameDialog
						title="Name your project"
						placeholder="Project Name"
						error={error && JSON.stringify(error)}
						onClose={handleClickClose}
						onSubmit={handleSubmit}
					/>
				</div>
			</div>
		</Layout>
	);
};

export default New;
