import { PencilIcon } from '@heroicons/react/24/outline';
import Button from 'components/atoms/Button';
import Text from 'components/atoms/Text';
import ButtonWithIcon from 'components/molecules/ButtonWithIcon/ButtonWithIcon';
import EditBillingAddressDialog from 'components/molecules/EditBillingAddressDialog';
import EditBillingBusinessDetailsDialog from 'components/molecules/EditBillingBusinessDetailsDialog';
import EditInvoiceNotesDialog from 'components/molecules/EditInvoiceNotesDialog';
import IconImage from 'components/molecules/IconImage';
import Modal from 'components/molecules/Modal/Modal';
import UpdatedInvoiceDialog from 'components/molecules/UpdatedInvoiceDialog';
import chartIcon from 'public/chart-square-bar.svg';
import { useEffect, useState } from 'react';
import { useGetUserInvoicesMutation } from 'redux/api/checkoutAPI';
import { IErrorMessage } from 'types/Auth';

export interface IInvoice {
	total: number;
	status: string;
	hosted_invoice_url: string;
	lines: {
		data: ILineData[];
	};
	status_transitions: {
		paid_at: number;
	};
	id: string;
}

interface ILineData {
	description: string;
	quantity: number;
}

const AccountBilling: React.FC = () => {
	const [getUserInvoices, { data, error }] = useGetUserInvoicesMutation();
	const [invoices, setInvoices] = useState<IInvoice[]>([]);
	const [errorMessage, setErrorMessage] = useState('');
	const [showEditBillingAddresssDialog, setShowEditBillingAddressDialog] =
		useState(false);
	const [showEditBusinessDetailsDialog, setShowEditBusinessDetailsDialog] =
		useState(false);
	const [showUpdatedInvoiceDialog, setShowUpdatedInvoiceDialog] =
		useState(false);
	const [showEditInvoiceNotesDialog, setShowInvoiceNotesDialog] =
		useState(false);

	// Input variables
	const [selectedInvoiceId, setSelectedInvoiceId] = useState<string>('');

	useEffect(() => {
		getUserInvoices();
	}, []);

	useEffect(() => {
		if (data) {
			setInvoices(data);
		}
	}, [data]);

	useEffect(() => {
		if (error) {
			try {
				if ('error' in error) {
					setErrorMessage(error.error);
					return;
				} else if ('data' in error) {
					const errorResponse = error.data as IErrorMessage;
					setErrorMessage(errorResponse.error.message);
					return;
				}
				setErrorMessage('Something went wrong');
			} catch (exception) {
				setErrorMessage('Something went wrong');
			}
		}
	}, [error]);

	return (
		<div className="w-full mb-8 grow">
			<section className="h-full px-8 ">
				<div className="h-full pb-8 overflow-auto">
					<h1 className="text-xl text-center uppercase">Billing</h1>

					<Text
						className={
							'font-inter font-thin tracking-normal !text-xl my-6 uppercase'
						}
						color="text-gray-900"
					>
						Billing History
					</Text>

					<div
						className={
							'm-auto p-4 bg-white rounded-md shadow-lg border inline-block'
						}
					>
						<div
							className={
								'grid gap-2 grid-cols-[120px_minmax(100px,240px)_minmax(100px,150px)_60px_minmax(100px,150px)_200px_150px]'
							}
						>
							<Text type="bold" className="pl-2 text-sm" color="gray-1000">
								Date
							</Text>
							<Text type="bold" className="pl-2 text-sm" color="gray-1000">
								Description
							</Text>
							<Text type="bold" className="pl-2 text-sm" color="gray-1000">
								Invoice Total
							</Text>
							<Text type="bold" className="pl-2 text-sm" color="gray-1000">
								Status
							</Text>

							<span></span>
							<span></span>
							<span></span>

							{invoices &&
								invoices.map((invoice) => {
									if (invoice && invoice.lines.data.length) {
										return (
											<>
												<div className="border border-solid flex items-center justify-center h-full border-primary-250 bg-[#F9F9FA] p-2">
													<Text className="text-sm">
														{new Date(
															invoice.status_transitions.paid_at * 1000
														).toLocaleDateString('en-AU', {
															day: '2-digit',
															month: 'short',
															year: 'numeric',
														})}
													</Text>
												</div>
												<div className="border border-solid flex items-center justify-center border-primary-250 bg-[#F9F9FA] p-2">
													<Text className="overflow-hidden text-sm text-ellipsis">
														{invoice.lines.data[0].quantity > 1
															? `${invoice.lines.data[0].quantity}x - `
															: ''}
														{invoice.lines.data[0].description}
													</Text>
												</div>
												<div className="border border-solid flex items-center justify-center border-primary-250 bg-[#F9F9FA] p-2">
													<Text className="overflow-hidden text-sm text-ellipsis">
														USD$ {(invoice.total / 100).toFixed(2)}
													</Text>
												</div>
												<div className="border border-solid flex items-center justify-center border-primary-250 bg-[#F9F9FA] p-2">
													<Text className="overflow-hidden text-sm capitalize text-ellipsis">
														{invoice.status}
													</Text>
												</div>
												<div
													className={`border border-solid flex items-center justify-center border-primary-250 bg-[#F9F9FA] p-2`}
												>
													<a
														href={`${invoice.hosted_invoice_url}`}
														target="_blank"
														rel="noopener noreferrer"
														className="flex items-center gap-1"
													>
														<IconImage
															icon={chartIcon}
															iconSize={16}
															className="mb-1"
														/>
														<span className="text-sm text-primary hover:cursor-pointer">
															View Original Invoice
														</span>
													</a>
												</div>

												<div>
													<Button
														className="mt-4"
														onClick={() => {
															setSelectedInvoiceId(invoice.id);
															setShowUpdatedInvoiceDialog(true);
														}}
													>
														VIEW UPDATED INVOICE
													</Button>
												</div>

												<div>
													<Button
														className="mt-4"
														onClick={() => {
															setSelectedInvoiceId(invoice.id);
															setShowInvoiceNotesDialog(true);
														}}
													>
														ADD NOTE
													</Button>
												</div>
											</>
										);
									}
								})}
						</div>
					</div>
					<div>
						<ButtonWithIcon
							className="mt-4"
							icon={PencilIcon}
							title="Edit billing address"
							onClick={() => {
								setShowEditBillingAddressDialog(true);
							}}
						/>
					</div>
					<Modal
						open={showEditBillingAddresssDialog}
						setOpen={setShowEditBillingAddressDialog}
						backdrop
						closeButton
						size="3xl"
					>
						{<EditBillingAddressDialog />}
					</Modal>

					{/* Handles the updated invoice dialog */}
					<Modal
						open={showUpdatedInvoiceDialog}
						setOpen={setShowUpdatedInvoiceDialog}
						backdrop
						closeButton
						size="fullscreen"
						id="updated-invoice-modal"
					>
						{<UpdatedInvoiceDialog invoiceId={selectedInvoiceId} />}
					</Modal>
					{/* Handles the invoice notes editing dialog */}
					<Modal
						open={showEditInvoiceNotesDialog}
						setOpen={setShowInvoiceNotesDialog}
						backdrop
						closeButton
						size="fullscreen"
						id={'edit-invoice-notes'}
					>
						{<EditInvoiceNotesDialog invoiceId={selectedInvoiceId} />}
					</Modal>
					<div>
						<ButtonWithIcon
							className="mt-4"
							icon={PencilIcon}
							title="Edit business details"
							onClick={() => {
								setShowEditBusinessDetailsDialog(true);
							}}
						/>
					</div>
					<Modal
						open={showEditBusinessDetailsDialog}
						setOpen={setShowEditBusinessDetailsDialog}
						backdrop
						closeButton
						size="3xl"
					>
						{<EditBillingBusinessDetailsDialog />}
					</Modal>
					{errorMessage && (
						<p className="flex items-center mt-4 text-xs text-primary">
							{errorMessage}
						</p>
					)}
				</div>
			</section>
		</div>
	);
};

export default AccountBilling;
