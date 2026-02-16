import Text from 'components/atoms/Text';
import Layout from 'components/organisms/Layout';
import { NextPage } from 'next';
import { useRouter } from 'next/router';
import { useEffect, useState } from 'react';
import 'react-toastify/dist/ReactToastify.css';
import { useConfirmUserLicenceSelectionMutation } from 'redux/api/authAPI';

const ConfirmLicense: NextPage = () => {
	const router = useRouter();
	const { code, email, accepted } = router.query;
	const [userAccepted, setUserAccepted] = useState(false);

	const [confirmUserLicenceSelection, { isSuccess, isError }] =
		useConfirmUserLicenceSelectionMutation();

	const removeTrailingSlash = (value: string) => {
		if (value.charAt(value.length - 1) === '/') {
			return value.slice(0, -1);
		} else {
			return value;
		}
	};

	useEffect(() => {
		const hasAccepted = accepted
			? Boolean(removeTrailingSlash(accepted as string))
			: false;
		setUserAccepted(hasAccepted);

		confirmUserLicenceSelection({
			email: email as string,
			token: code as string,
			userAcceptedInvitation: hasAccepted,
		});
	}, [email, code, accepted]);

	return (
		<Layout projectName="" removeProtection>
			<div className="flex flex-col items-center p-2 pt-12 w-full h-full bg-[#F9FAFB]">
				<section className="max-w-[530px]">
					<Text
						className="w-full text-left font-inter font-thin tracking-normal !text-xl my-6"
						color="text-gray-900"
					>
						LICENCE INVITATION
					</Text>
					{isSuccess && userAccepted && (
						<Text>Licence updated. Thanks for letting us know.</Text>
					)}
					{isSuccess && !userAccepted && (
						<Text>
							Licence invitation declined. Thanks for letting us know.
						</Text>
					)}
					{isError && (
						<Text>There has been an error updating the licence.</Text>
					)}
				</section>
			</div>
		</Layout>
	);
};

export default ConfirmLicense;
