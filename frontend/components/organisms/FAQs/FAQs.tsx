import { MagnifyingGlassIcon } from '@heroicons/react/24/outline';
import Input from 'components/atoms/Input';
import FAQItem from 'components/molecules/FAQItem';
import { useState } from 'react';
import { useGetFaqsQuery } from 'redux/api/faqAPI';

const FAQs: React.FC = () => {
	const { data, isError } = useGetFaqsQuery();
	const [search, setSearch] = useState('');

	return (
		<div className="w-full mb-8 grow">
			<section className="h-full px-8 ">
				<div className="h-full pb-8 overflow-auto flex flex-col items-center">
					<div className="w-full max-w-screen-xl space-y-4 rounded-md drop-shadow-lg p-8 bg-white">
						<div className="flex justify-between items-center">
							<h1 className="text-xl text-center font-bold mr-4">
								Frequently asked questions
							</h1>
							<Input
								id="search"
								type="text"
								placeholder="Search"
								value={search}
								onChange={setSearch}
								Icon={MagnifyingGlassIcon}
							/>
						</div>

						<div className="space-y-4">
							{data
								?.filter((faq) =>
									faq.question.toLowerCase().includes(search.toLowerCase())
								)
								.map((faq) => (
									<FAQItem
										key={faq.id}
										question={faq.question}
										answer={faq.answer}
									/>
								))}
							{isError && (
								<p className="flex items-center mt-4 text-xs text-primary">
									There was an error trying to retrieve the FAQs.
								</p>
							)}
						</div>
					</div>
				</div>
			</section>
		</div>
	);
};

export default FAQs;
