import { Dialog, Transition } from '@headlessui/react';
import { XCircleIcon } from '@heroicons/react/24/outline';
import IconButton from 'components/molecules/IconButton';
import React, { Fragment, useRef } from 'react';
export interface ModalProps {
	open: boolean;
	setOpen: React.Dispatch<React.SetStateAction<boolean>>;
	children: React.ReactNode;
	size?: 'lg' | 'xl' | '2xl' | '3xl' | 'fullscreen';
	shiftRight?: boolean;
	backdrop?: boolean;
	closeButton?: boolean;
	id?: string;
}

const Modal: React.FC<ModalProps> = ({
	open,
	setOpen,
	children,
	size = 'lg',
	shiftRight = false,
	backdrop = false,
	closeButton = false,
	id,
}) => {
	const cancelButtonRef = useRef(null);

	const modalSize = {
		lg: 'sm:max-w-lg',
		xl: 'sm:max-w-xl',
		'2xl': 'sm:max-w-2xl',
		'3xl': 'sm:max-w-3xl',
		fullscreen: 'max-w-5xl:max-w-5xl',
	};

	const parsedId = id ?? '';

	return (
		<Transition.Root show={open} as={Fragment}>
			<Dialog
				as="div"
				className="relative z-10"
				initialFocus={cancelButtonRef}
				onClose={setOpen}
			>
				<Transition.Child
					as={Fragment}
					enter="ease-out duration-300"
					enterFrom="opacity-0"
					enterTo="opacity-100"
					leave="ease-in duration-200"
					leaveFrom="opacity-100"
					leaveTo="opacity-0"
				>
					<div className="fixed inset-0 transition-opacity" />
				</Transition.Child>

				<div className="fixed inset-0 z-10 overflow-y-auto">
					<div
						className={`flex min-h-full items-end justify-center p-4 text-center sm:items-center sm:p-0 ${
							shiftRight && 'ml-[40%]'
						} ${backdrop && 'bg-black/40'}`}
					>
						<div className="relative">
							<Transition.Child
								as={Fragment}
								enter="ease-out duration-300"
								enterFrom="opacity-0 translate-y-4 sm:translate-y-0 sm:scale-95"
								enterTo="opacity-100 translate-y-0 sm:scale-100"
								leave="ease-in duration-200"
								leaveFrom="opacity-100 translate-y-0 sm:scale-100"
								leaveTo="opacity-0 translate-y-4 sm:translate-y-0 sm:scale-95"
							>
								<Dialog.Panel
									id={parsedId}
									className={`relative transform overflow-hidden rounded-lg bg-white px-4 pt-5 pb-4 text-left shadow-xl transition-all sm:my-8 sm:w-full sm:p-6 ${modalSize[size]}`}
								>
									{children}
								</Dialog.Panel>
							</Transition.Child>
							{closeButton && (
								<IconButton
									className="!absolute top-[20px] right-[-30px]"
									icon={XCircleIcon}
									onClick={() => {}}
								/>
							)}
						</div>
					</div>
				</div>
			</Dialog>
		</Transition.Root>
	);
};

export default Modal;
