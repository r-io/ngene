import Button from 'components/atoms/Button';
import CheckBox, { IOption } from 'components/atoms/CheckBox/CheckBox';
import Input from 'components/atoms/Input';
import Select from 'components/atoms/Select';
import TextareaInput from 'components/atoms/TextareaInput';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import {
	useGetContactUsTopicsQuery,
	useSendContactUsEmailMutation,
} from 'redux/api/contactUsAPI';
import { useAppSelector } from 'redux/hooks';

const ContactUs: React.FC = () => {
	const user = useAppSelector((state) => state.user);
	const { data } = useGetContactUsTopicsQuery();
	const [email, setEmail] = useState('');
	const [subject, setSubject] = useState('');
	const [message, setMessage] = useState('');
	const [topics, setTopics] = useState<{ id: string; label: string }[]>([]);
	const [selectedTopic, setSelectedTopic] = useState('');
	const [isChecked, setIsChecked] = useState(false);
	const [sendContactUsEmail, { isSuccess }] = useSendContactUsEmailMutation();

	useEffect(() => {
		if (user && user.email) {
			setEmail(user.email);
		}
	}, [user]);

	useEffect(() => {
		if (data) {
			const transformedTopics = data.map((topic, index) => {
				return {
					id: String(index),
					label: topic.topic,
				};
			});
			transformedTopics.push({
				id: String(data.length),
				label: 'Other',
			});
			setTopics(transformedTopics);
		}
	}, [data]);

	const isSubmitDisabled = () => {
		return !email || !isChecked || !selectedTopic || !subject || !message;
	};

	const handleSubmit = () => {
		sendContactUsEmail({
			firstName: user.firstName || '',
			email,
			topic: selectedTopic,
			subject,
			message,
		});
	};

	useEffect(() => {
		if (isSuccess) {
			setSelectedTopic('');
			setSubject('');
			setMessage('');
			setIsChecked(false);
		}
	}, [isSuccess]);

	const checkboxItem: IOption = {
		id: 1,
		title: (
			<p>
				By submitting this form, you confirm that you have read and agree to{' '}
				<Link
					className={'inline text-primary'}
					href={'/view-terms-and-conditions'}
				>
					<span className="cursor-pointer text-primary">
						Choicemetrics Terms of Service
					</span>
				</Link>{' '}
				and{' '}
				<Link className={'inline text-primary'} href={'/privacy-policy'}>
					<span className="cursor-pointer text-primary">Privacy statement</span>
				</Link>
			</p>
		),
		checked: false,
	};

	return (
		<div className="w-full mb-8 grow">
			<section className="h-full px-8 ">
				<div className="flex flex-col items-center h-full pb-8 overflow-auto">
					<div className="w-full max-w-screen-xl p-8 space-y-4 bg-white rounded-md drop-shadow-lg">
						<div className="flex items-center justify-between">
							<h1 className="mr-4 text-xl font-bold text-left">Contact Us</h1>
						</div>

						<div className="space-y-4">
							<label className="block text-sm font-bold tracking-normal font-inter text-[#111928]">
								Your email address{' '}
								<span className="font-thin">(So we can reply to you)</span>
							</label>
							<Input
								inputClassName="bg-gray-300"
								placeholder="name@example.com"
								type="email"
								value={email}
								onChange={setEmail}
								isDisabled={true}
							/>
							<Select
								options={topics}
								label="Select a topic"
								rounded
								selected={selectedTopic}
								onChange={setSelectedTopic}
								size="normal"
								placeholder="Topic"
							/>
							<Input
								type="text"
								inputClassName="bg-white"
								label="Subject"
								value={subject}
								onChange={setSubject}
							/>
							<TextareaInput
								onChange={setMessage}
								rows={5}
								label="Your message"
								value={message}
							/>
							<CheckBox
								item={checkboxItem}
								onChange={() => setIsChecked((prevState) => !prevState)}
							/>
							<Button
								className="border-0"
								onClick={handleSubmit}
								isDisabled={isSubmitDisabled()}
							>
								SUBMIT
							</Button>
							{isSuccess && (
								<p>
									We&apos;ve received your message and will get back to you
									soon!
								</p>
							)}
						</div>
					</div>
				</div>
			</section>
		</div>
	);
};

export default ContactUs;
