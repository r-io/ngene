import { ArrowDownTrayIcon, XMarkIcon } from '@heroicons/react/24/solid';
import Heading from 'components/atoms/Heading';
import ButtonWithIcon from 'components/molecules/ButtonWithIcon';
import ImportDesignUploadFromDesktop from 'components/organisms/ImportDesignUploadFromDesktop';
import Layout from 'components/organisms/Layout';
import { useRouter } from 'next/router';

const ImportDesign = () => {
	const router = useRouter();
	const projectId = Number(router.query.projectId);

	const handleDownloadExampleFile = () => {
		const url = '/design_example.xlsx';
		if (typeof window !== 'undefined') {
			window.location.href = url;
		}
	};

	return (
		<Layout>
			<div className="flex flex-col w-full h-full grow">
				<div className="flex grow justify-center bg-gray-200">
					<div className="h-[630px] w-[900px] mt-2 rounded-lg bg-white shadow-sm">
						<Heading
							type="h3"
							colour="text-black"
							className="my-9 font-normal leading-7 tracking-[1px] uppercase"
							isCentered
						>
							Import Design <span className="block">Matrix</span>
						</Heading>
						<ImportDesignUploadFromDesktop
							projectId={projectId}
							router={router}
						/>
						<div className="flex justify-center my-6">
							<div className="flex flex-row justify-center space-x-4">
								<ButtonWithIcon
									type="secondary"
									title="Cancel"
									icon={XMarkIcon}
									iconSize={18}
									onClick={() => router.back()}
								/>
								<ButtonWithIcon
									type="secondary"
									title="Example"
									icon={ArrowDownTrayIcon}
									iconSize={16}
									onClick={handleDownloadExampleFile}
								/>
							</div>
						</div>
					</div>
				</div>
			</div>
		</Layout>
	);
};

export default ImportDesign;
