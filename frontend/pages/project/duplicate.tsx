import NameDialog from 'components/molecules/NameDialog';
import Spinner from 'components/molecules/Spinner';
import Layout from 'components/organisms/Layout';
import { useRouter } from 'next/router';
import { useEffect } from 'react';
import { useDuplicateDeepCopyDemoProjectsMutation, useDuplicateDemoProjectMutation } from 'redux/api/demoProjectAPI';

const Duplicate = () => {
	const router = useRouter();
	const { demoProjectId } = router.query;

	const [duplicateDemoProject, { isSuccess, data, error, isLoading }] =
		useDuplicateDemoProjectMutation();

	const [deepCopyDemoProject, {isSuccess:isDeepCopySuccess, data:deepCopyData, error:deepCopyError,isLoading:deepCopyIsLoading}] = 
		useDuplicateDeepCopyDemoProjectsMutation();


	const showSpinner = () => (deepCopyIsLoading || isDeepCopySuccess);

	useEffect(() => {
		if (isSuccess && data) {
			if (data.folders.length && data.folders[0].experiments.length) {
				router.push(
					`/project/${data.id}/folder/${data.folders[0].id}/experiment/${data.folders[0].experiments[0].id}/script`
				);
			} else {
				router.push(`/project/${data.id}/options`);
			}
		}
	}, [isSuccess, data, router]);


	useEffect(() => {
		if (isDeepCopySuccess && deepCopyData) {
			if (deepCopyData.folders.length && deepCopyData.folders[0].experiments.length) {
				router.push(
					`/project/${deepCopyData.id}/folder/${deepCopyData.folders[0].id}/experiment/${deepCopyData.folders[0].experiments[0].id}/script`
				);
			} else {
				router.push(`/project/${deepCopyData.id}/options`);
			}
		}
	}, [isDeepCopySuccess, deepCopyData, router]);


	const handleSubmit = (name: string) => {
		if(deepCopyIsLoading){
			return;
		}
		deepCopyDemoProject({
			demoProjectId: Number(demoProjectId),
			projectName: name,
		});
	};

	const handleClickClose = () => {
		router.back();
	};

	

	return (
		<Layout projectName="">
			<div className="flex flex-col w-full h-full grow">
				
				<div className="flex items-center justify-center bg-gray-200 grow">
					{showSpinner() && <Spinner />}
					{!showSpinner() &&
						<NameDialog
							title="Name your project"
							placeholder="Project Name"
							error={error && JSON.stringify(error)}
							onClose={handleClickClose}
							onSubmit={handleSubmit}
						/>
					}
				</div>
			</div>
		</Layout>
	);
};

export default Duplicate;
