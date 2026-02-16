import { CheckIcon } from '@heroicons/react/24/outline';
import Button from 'components/atoms/Button';
import Divider from 'components/atoms/Divider';
import Heading from 'components/atoms/Heading';
import Text from 'components/atoms/Text';
import TextareaInput from 'components/atoms/TextareaInput';
import IconImage from 'components/molecules/IconImage';
import React, { useEffect, useState } from 'react';
import { useGetUserMutation } from 'redux/api/authAPI';
import {
	useGetInvoiceDetailsMutation,
	useUpdateInvoiceNotesDetailsMutation,
} from 'redux/api/invoiceUpdateAPI';
import { useAppDispatch, useAppSelector } from 'redux/hooks';
import { loadUser } from 'redux/slices/userSlice';
import { IInvoiceNotes } from 'types/Auth';

interface IEditInvoiceNotesDialog {
	invoiceId: string;
}

const EditInvoiceNotesDialog: React.FC<IEditInvoiceNotesDialog> = ({
	invoiceId,
}) => {
	const activeUser = useAppSelector((state) => state.user);
	const dispatch = useAppDispatch();
	const [getUser, { data: userData, isSuccess: userIsSuccess }] =
		useGetUserMutation();

	useEffect(() => {
		if (userIsSuccess && userData) {
			dispatch(loadUser(userData));
		}
	}, [userIsSuccess, userData]);

	// Input variables
	const [note, setNote] = useState<string>('');

	const [haveNotesChanged, setHaveNotesChanged] = useState(false);
	const [haveSubmittedNotes, setHaveSubmittedNotes] = useState(false);

	const [
		haveNotesUpdated,
		{ data: haveNotesUpdatedData, isSuccess: haveNotesUpdatedIsSuccess },
	] = useUpdateInvoiceNotesDetailsMutation();

	const handleSubmit = async () => {
		await haveNotesUpdated({
			invoiceId: invoiceId,
			description: note,
		});
	};

	const noteIsEmpty = (note: IInvoiceNotes | undefined): boolean => {
		console.log(note?.description);

		if (note === undefined) return true;
		if (
			note?.description === '' ||
			note?.description === undefined ||
			note?.description === null
		) {
			return true;
		}
		return false;
	};

	// Stripe
	const [getInvoice, { data: invoiceData, isSuccess: invoiceDataIsSuccess }] =
		useGetInvoiceDetailsMutation();

	useEffect(() => {
		try {
			if (!invoiceDataIsSuccess) {
				const request = { id: invoiceId };
				getInvoice({ id: invoiceId });
			}
			if (invoiceDataIsSuccess) {
				setNote(invoiceData!.metadata.notes ?? '');
			}
		} catch (e) {
			throw e;
		}
	}, [invoiceDataIsSuccess, invoiceData]);

	useEffect(() => {
		if (userData === null) {
			getUser();
			return;
		}
		console.log('No user found');
	}, [userData]);

	useEffect(() => {
		if (haveNotesUpdatedData) {
			// once the address has been updated, update the button
			setHaveNotesChanged(false);

			setHaveSubmittedNotes(true);
		}
	}, [haveNotesUpdatedData]);

	return (
		<section className="relative p-2 min-w-80">
			<Heading type="h3" colour="text-black" className="text-center">
				Edit Invoice Notes
			</Heading>
			<Divider className="my-4 border-t-2 border-primary" />

			<>
				<div className="grid items-end grid-cols-1 gap-4 ">
					<TextareaInput
						value={note}
						rows={5}
						label="Notes"
						id="notes"
						onChange={(value: string) => {
							setNote(value);
							setHaveNotesChanged(true);
						}}
					/>
				</div>
			</>

			<Divider className="my-6 border-2" />

			<div className="flex items-start justify-between mt-8">
				<div className="flex flex-col">
					<Button
						className="font-bold tracking-normal uppercase font-inter"
						onClick={handleSubmit}
						isDisabled={haveNotesChanged === false}
					>
						Apply change
					</Button>

					{haveSubmittedNotes && (
						<div className="flex gap-1 mt-2">
							<IconImage
								icon={CheckIcon}
								iconSize={18}
								className="stroke-[3] stroke-blue"
							/>
							<Text color="text-blue">Notes successfully updated</Text>
						</div>
					)}
				</div>
			</div>
		</section>
	);
};

export default EditInvoiceNotesDialog;
