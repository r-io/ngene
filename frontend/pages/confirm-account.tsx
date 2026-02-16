import 'react-toastify/dist/ReactToastify.css';

import Layout from 'components/organisms/Layout';
import { NextPage } from 'next';
import { useRouter } from 'next/router';
import { useEffect, useState } from 'react';
import { useConfirmUserAndLoginMutation } from 'redux/api/authAPI';

const AccountConfirmed: NextPage = () => {
	const router = useRouter();
	const { email, token } = router.query;
	const [confirmUserAndVerify, { data, isSuccess, error }] =
		useConfirmUserAndLoginMutation();
	const [redirect, setRedirect] = useState(false);

	const removeTrailingSlash = (value: string) => {
		if (value.charAt(value.length - 1) === '/') {
			return value.slice(0, -1);
		} else {
			return value;
		}
	};
	useEffect(() => {
		if (email && token) {
			confirmUserAndVerify({
				email: removeTrailingSlash(email as string),
				token: removeTrailingSlash(token as string),
			});
		}
		// eslint-disable-next-line
	}, [email, token]);

	useEffect(() => {
		if (isSuccess && data) {
			localStorage.setItem('accessToken', data.jwt);
			setRedirect(true);
		}
	}, [isSuccess, data]);

	useEffect(() => {
		if (error) {
			router.push('/login');
		}
	}, [error]);

	useEffect(() => {
		if (redirect) {
			router.push('my-account?tab=licence');
		}
	}, [redirect]);

	return (
		<Layout projectName="" removeProtection>
			<span></span>
		</Layout>
	);
};

export default AccountConfirmed;
