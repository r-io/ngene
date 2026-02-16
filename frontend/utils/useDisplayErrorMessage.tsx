import { SerializedError } from '@reduxjs/toolkit';
import { FetchBaseQueryError } from '@reduxjs/toolkit/dist/query';
import { useEffect } from 'react';
import { toast } from 'react-toastify';
import { IErrorMessage } from 'types/Auth';

export const useDisplayErrorMessage = (
	isError: boolean,
	error: FetchBaseQueryError | SerializedError | undefined
) => {
	useEffect(() => {
		if (isError && error) {
			let errorMessage = 'Something went wrong';

			if ('error' in error) {
				errorMessage = error.error;
			} else if ('data' in error) {
				const errorResponse = error.data as IErrorMessage;
				errorMessage = errorResponse.error.message;
			}

			toast.error(errorMessage, {
				closeOnClick: true,
			});
		}
	}, [isError, error]);
};
