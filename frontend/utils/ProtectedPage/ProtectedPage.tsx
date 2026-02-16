import Spinner from 'components/molecules/Spinner';
import { useRouter } from 'next/router';
import React, { useEffect } from 'react';
import { useGetUserMutation } from 'redux/api/authAPI';
import { useCompletePausedPurchaseMutation } from 'redux/api/userLicenseAPI';
import { useAppDispatch, useAppSelector } from 'redux/hooks';
import { loadUser } from 'redux/slices/userSlice';

export interface ProtectedPageProps {
	children?: React.ReactNode;
}

const ProtectedPage: React.FC<ProtectedPageProps> = ({ children }) => {
	const router = useRouter();

	const user = useAppSelector((state) => state.user);
	const { asPath } = router;

	const dispatch = useAppDispatch();
	const [getUser, { data, isLoading, isError, isSuccess }] =
		useGetUserMutation();

	const [completePausedPurchase, {data:purchaseData, isLoading:isPurchaseLoading}] = useCompletePausedPurchaseMutation();

	useEffect(() => {
		if (isSuccess && data) {
			dispatch(loadUser({
				...data,
				hasSeenLicencePage:user.hasSeenLicencePage,
			}));
		}
	}, [isSuccess, data, dispatch]);

	useEffect(() => {
		if (!user.id) {
			getUser();
		}
	}, [user, getUser]);

	const isLicenseInvalid = (
		license: { id: number; expiry_date: string } | undefined
	): boolean => {
		const today = new Date();
		let isInvalid = false;

		if (!license) {
			isInvalid = true;
			return isInvalid;
		}

		const licenseExpiryDate = new Date(license.expiry_date);
		if (today > licenseExpiryDate) {
			isInvalid = true;
		}

		return isInvalid;
	};

	const isAdmin = (role: String | undefined): boolean => {
		if (role == 'Admin') {
			return true;
		}
		return false;
	};

	useEffect(() => {
		if(user.user_licenses_member ===null){
			completePausedPurchase({email:user?.email!});
		}

		if (user.id && isLicenseInvalid(user?.user_licenses_member)) {
			if (asPath.includes('dashboard') || asPath.includes('project')) {
				router.push('/my-account?tab=licence');
			}
		}
		// If a user does not have the admin role they can not view the
		// /admin-panel or any child paths of it
		if (asPath.includes('admin-panel') && !isAdmin(user?.role?.name)) {
			router.push('/');
		}


		// If a user does not have a license assigned then after logging in they get forwarded
		// to the licence screen
		if(user.id && !asPath.includes('/my-account?tab=licence') && user.hasSeenLicencePage===false && isLicenseInvalid(user?.user_licenses_member)){
			dispatch(
				loadUser({hasSeenLicencePage: true})
			);
			router.push('/my-account?tab=licence');
		}
	}, [user.id, user.user_licenses_member]);

	if (user.id) return <>{children}</>;

	if (isError) {
		localStorage.removeItem('accessToken');
		router.push('/');
	}

	if (isLoading) return <Spinner />;

	if (isSuccess && user.id && data) return <>{children}</>;

	return null;
};

export default ProtectedPage;


