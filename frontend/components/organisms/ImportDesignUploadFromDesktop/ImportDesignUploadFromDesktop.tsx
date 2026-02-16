import Button from 'components/atoms/Button';
import Text from 'components/atoms/Text';
import { NextRouter } from 'next/router';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useDropzone } from 'react-dropzone';
import { useDispatch } from 'react-redux';
import { toast } from 'react-toastify';
import { useGetProjectQuery, useOpenFileMutation } from 'redux/api/projectAPI';
import { toggleOpenFolderId } from 'redux/slices/folderSlice';

export interface IImportDesignUploadFromDesktop {
	projectId: number;
	router: NextRouter;
}

const ImportDesignUploadFromDesktop: React.FC<
	IImportDesignUploadFromDesktop
> = ({ projectId, router }) => {
	const inputFile = useRef<HTMLInputElement>(null);
	const [openFile, { data, isSuccess }] = useOpenFileMutation();

	const [redirectUrl, setRedirectUrl] = useState<string | null>(null);

	const dispatch = useDispatch();

	const {
		data: project,
		isSuccess: isGetProjectSuccess,
		refetch: projectRefetch,
	} = useGetProjectQuery(projectId);

	const toBase64 = (file: File) =>
		new Promise<string>((resolve, reject) => {
			const reader = new FileReader();
			reader.readAsDataURL(file);
			reader.onload = () => resolve(reader.result as string);
			reader.onerror = (error) => reject(error);
		});

	const uploadFile = async (file: File) => {
		const { name } = file;
		const extension = name.split('.')[1];
		if (!['ngs', 'ngd', 'ngp', 'xls', 'xlsx', 'csv'].includes(extension)) {
			toast.error('File format not supported');
		} else {
			const base64File = await toBase64(file);
			const splittedBase64File = base64File.split(';base64,');
			const fileBase64 = splittedBase64File[1];
			const folderId = Number(router.query.folder);

			openFile({
				name: name.split('.')[0],
				file: fileBase64,
				extension,
				projectId,
				folderId,
			});
		}
	};

	const handleClickSelectFile = () => {
		inputFile?.current?.click();
	};

	const handleChangeFile = (e: React.ChangeEvent<HTMLInputElement>) => {
		if (e.target.files?.length) {
			uploadFile(e.target.files[0]);
		}
	};

	const onDrop = useCallback((acceptedFiles: File[]) => {
		uploadFile(acceptedFiles[0]);
		// eslint-disable-next-line
	}, []);
	const { getRootProps, getInputProps, isDragActive } = useDropzone({ onDrop });

	useEffect(() => {
		if (isSuccess) {
			if (data?.action === 'experiment' || data?.action === 'result') {
				const experimentId = data.experiment.id;
				const folderId = data.folder.id;
				projectRefetch();
				dispatch(toggleOpenFolderId({ folderId: folderId, forceOpen: true }));
				const endpoint = data?.action === 'experiment' ? 'script' : 'result';
				setRedirectUrl(
					`/project/${projectId}/folder/${folderId}/experiment/${experimentId}/${endpoint}`
				);
			}
		}
		// eslint-disable-next-line
	}, [isSuccess]);

	useEffect(() => {
		if (project && isGetProjectSuccess) {
			if (redirectUrl) {
				router.push(redirectUrl);
				setRedirectUrl(null);
			}
		}
		// eslint-disable-next-line
	}, [project, isGetProjectSuccess]);

	return (
		<div
			{...getRootProps()}
			className={`
				h-96 w-max-[860px] bg-[#F9FAFB] grow mx-4 
				flex flex-row flex-wrap gap-x-2 gap-y-4 rounded-lg 
				justify-center md:justify-start overflow-y-auto
			`}
			onClick={() => null}
		>
			<div
				className={`flex w-full border-dashed border-blue border-4 ${
					isDragActive && 'bg-gray-200'
				}`}
			>
				<div className="flex flex-col items-center justify-center w-full">
					<Text className="text-4xl" color="text-blue">
						Drop .XLS, .XLSX, CSV or .NGD File Here
					</Text>
					<Text className="my-4 text-sm" color="text-blue">
						or if you prefer
					</Text>
					<Button onClick={handleClickSelectFile}>
						<Text className="uppercase" color="text-white" type="bold">
							Select file from your device
						</Text>
						<input
							{...getInputProps()}
							className="hidden"
							type="file"
							id="file"
							ref={inputFile}
							accept=".ngs,.ngd,.ngp,.xls,.xlsx,.csv"
							onChange={handleChangeFile}
						/>
					</Button>
				</div>
			</div>
		</div>
	);
};

export default ImportDesignUploadFromDesktop;
