import Button from 'components/atoms/Button';
import Input from 'components/atoms/Input';
import Select from 'components/atoms/Select';
import Text from 'components/atoms/Text';
import Modal from 'components/molecules/Modal';
import Spinner from 'components/molecules/Spinner';
import { useEffect, useState } from 'react';
import { useCreateFreeUserLicenseMutation, useGetMemberMutation } from 'redux/api/userLicenseAPI';

import { AccountTypeEnum, LicenseDurationEnum, licenseDurationLabelToEnum, LicenseTypeEnum, stringToAccountType, stringToLicenseType } from 'types/UserLicense';
import FreeLicenses from './FreeLicense.tsx';

export const useDebounce = (value: string, delay = 500) => {
	const [debouncedValue, setDebouncedValue] = useState(value);

	useEffect(() => {
		const id = setTimeout(() => {
			setDebouncedValue(value);
		}, delay);

		return () => {
			clearTimeout(id);
		};
	}, [value, delay]);

	return debouncedValue;
};


const CreateFreeLicense: React.FC = () => {

	const [email, setEmail] = useState('');
	const [fname,setFname] = useState('');
	const [lname,setLname] = useState('');
	const [type, setType] = useState<AccountTypeEnum | undefined>(AccountTypeEnum.Regular);
	const [tier, setTier] = useState<LicenseTypeEnum | undefined>(LicenseTypeEnum.Basic);
	const [duration, setDuration] = useState<string>('1 week');
	const [number, setNumber] = useState(1);
	const [comment, setComment] = useState('');
	const [showCreatedLicenseDialog, setShowCreatedLicenseDialog] = useState(false);
	const [showCreatedLicenseFailedDialog, setShowCreatedLicenseFailedDialog] = useState(false);
	const [getMember, { isSuccess: getMemberIsSuccess, data: getMemberData }] =
			useGetMemberMutation();

	const [createFreeUserLicense, { data: createdLicenseData, isSuccess: createdLicenseIsSuccess,isLoading: createLicenseIsLoading, isError: createLicenseFailed }] =
	useCreateFreeUserLicenseMutation();

	useEffect(() => {
		setShowCreatedLicenseDialog(createdLicenseIsSuccess);
	}, [createdLicenseIsSuccess]);

	useEffect(() => {
		setShowCreatedLicenseFailedDialog(createLicenseFailed);
	}, [createLicenseFailed]);

	// Check if the email is a valid user, every email change.
	const debouncedEmail = useDebounce(email);

	useEffect(() => {
		if (debouncedEmail.length > 2) {
			validateEmail(debouncedEmail);
		}
	}, [debouncedEmail]);

	const resetUser = () => {
		setFname('');
		setLname('');
	};

	const validateEmail = (value: string) => {
		setEmail(value);
		if (!value.length) {
			resetUser();
			return;
		}
		getMember(value);
	};

	useEffect(() => {
		console.log('testytesttest');
		if (getMemberIsSuccess) {
			if (getMemberData) {
				setFname(getMemberData.firstName);
				setLname(getMemberData.lastName);
			} else {
				resetUser();
			}
		}
	}, [getMemberIsSuccess, getMemberData]);

	const licenseDurationEnumToLabel = (value:LicenseDurationEnum | undefined) =>{
		switch (value){
			case LicenseDurationEnum.weekly_1:
				return '1 week'
			case LicenseDurationEnum.weekly_2:
				return '2 weeks'
			case LicenseDurationEnum.monthly_1:
				return '1 month'
			case LicenseDurationEnum.monthly_2:
				return '2 months'
			case LicenseDurationEnum.monthly_3:
				return '3 months'
			case LicenseDurationEnum.monthly_6:
				return '6 months'
			case LicenseDurationEnum.yearly_1:
				return '1 year'
			case LicenseDurationEnum.yearly_3:
				return '3 years'
		}
	};

	const accountTypeEnumToLabel = (value:AccountTypeEnum | undefined) =>{
		switch (value){
			case AccountTypeEnum.Academic:
				return 'Academic'
			case AccountTypeEnum.Regular:
				return 'Regular'
			case AccountTypeEnum.Classroom:
				return 'Classroom'
		}
	};

	const handleCreateFreeLicence = () => {
		const today = new Date();
			const expiryDate = new Date();
			expiryDate.setDate(expiryDate.getDate() + 30);
			const uuid = crypto.randomUUID();

		//
		createFreeUserLicense({
			account_license: String(type),
			start_date: today.toISOString(),
			expiry_date: expiryDate.toISOString(),
			school_name: '',
			license_name: String(tier),
			license_number: `costas-test-free-license-${uuid.slice(0, 6)}-01`,
			assign_to: email,
			first_name: fname,
			last_name: lname,
			number_of_licenses: number,
			period: String(licenseDurationLabelToEnum(duration!)),
			comment: comment,
		});
	};

	return (
		<div className="w-full mb-8 grow overflow-visible">
			<section className="h-full  ">
				<div className="h-full pb-8 ">
					<div
						className={
							'm-auto p-4 bg-white rounded-md shadow-lg border inline-block'
						}
					>
						<div
							className={
								'grid gap-2 grid-cols-[200px_180px_180px_180px_180px_180px_100px_200px_150px]'
							}
						>
							<Text type="bold" className="pl-2 text-sm" color="gray-1000">
								Email
							</Text>
							<Text type="bold" className="pl-2 text-sm" color="gray-1000">
								First Name
							</Text>
							<Text type="bold" className="pl-2 text-sm" color="gray-1000">
								Last Name
							</Text>
							<Text type="bold" className="pl-2 text-sm" color="gray-1000">
								Type
							</Text>
							<Text type="bold" className="pl-2 text-sm" color="gray-1000">
								Tier
							</Text>
							<Text type="bold" className="pl-2 text-sm" color="gray-1000">
								Duration
							</Text>
							<Text type="bold" className="pl-2 text-sm" color="gray-1000">
								Number
							</Text>
							<Text type="bold" className="pl-2 text-sm" color="gray-1000">
								Comment
							</Text>
							<span></span>

								<div className="flex items-center justify-center p-2">
									<Input
										key="assignedAt"
										type="text"
										value={email}
										onChange={setEmail}
									/>
								</div>
								<div className="flex items-center justify-center p-2">
									<Input
										key="assignedAt"
										type="text"
										value={fname}
										onChange={setFname}
									/>
								</div>
								<div className="flex items-center justify-center p-2">
									<Input
										key="assignedAt"
										type="text"
										value={lname}
										onChange={setLname}
									/>
								</div>
								<div className="flex items-center p-2">
									<Select
										className='mt-1 relative rounded-lg shadow-sm w-40'
										options={(Object.values(AccountTypeEnum)).map((option) => (
												{
														id: option.indexOf.toString(),
														value: 'one',
														label: accountTypeEnumToLabel(option)!,
												}
										),
									)}
										rounded
										selected={type}
										onChange={(value: string) => setType(stringToAccountType(value))}
										size="normal"
									/>
								</div>
								<div className="flex items-center p-2">
								<Select
										className='mt-1 relative rounded-lg shadow-sm w-40'
										options={(Object.values(LicenseTypeEnum)).map((option) => (
													{
															id: option.indexOf.toString(),
															value: 'one',
															label: option,
													}
											),
										)}
										rounded
										selected={tier}
										onChange={(value: string) => setTier(stringToLicenseType(value))}
										size="normal"
									/>
								</div>
								<div className="flex items-center p-2">
								<Select
										className='mt-1 relative rounded-lg shadow-sm w-40'
										options={(Object.values(LicenseDurationEnum)).map((option) => (
													{
															id: option.indexOf.toString(),
															value: option,
															label: licenseDurationEnumToLabel(option)?? 'Invalid license',
													}
											),
										)}
										rounded
										selected={licenseDurationEnumToLabel(LicenseDurationEnum.weekly_1)}
										onChange={(value) =>setDuration(value)}
										size="normal"
									/>
								</div>
								<div className={`flex items-center p-2`}>
									<Input
										key="assignedAt"
										type="number"
										value={number}
										onChange={setNumber}
										min={1}
									/>
								</div>
								<div className={`flex items-center p-2`}>
									<Input
										key="assignedAt"
										type="text"
										value={comment}
										onChange={setComment}
									/>
								</div>

								<div className={`flex items-center p-2`}>
								{createLicenseIsLoading && <Spinner />}
								<Button
									className="mx-6 rounded-lg bg-primary text-white border border-primary h-[42px] py-3 mt-1"
									type="custom"
									onClick={handleCreateFreeLicence}
								>
									Create
								</Button>
								</div>
								<Modal
									open={showCreatedLicenseDialog}
									setOpen={setShowCreatedLicenseDialog}
									backdrop
									closeButton
									size="3xl"
								>
									<Text className="flex flex-1 m-auto">Licence creation successful</Text>
								</Modal>
								<Modal
									open={showCreatedLicenseFailedDialog}
									setOpen={setShowCreatedLicenseFailedDialog}
									backdrop
									closeButton
									size="3xl"
								>
									<Text className="flex flex-1 m-auto">Licence creation failed</Text>
								</Modal>
						</div>

					</div>
					<div className={'h-10'}></div>
					<div
						className={
							'm-auto p-4 bg-white rounded-md shadow-lg border inline-block '
						}
					>
					<FreeLicenses></FreeLicenses>
					</div>
				</div>
			</section>
		</div>
	);
};

export default CreateFreeLicense;
