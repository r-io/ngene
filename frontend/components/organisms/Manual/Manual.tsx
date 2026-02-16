import Button from 'components/atoms/Button';

const Manual: React.FC = () => {
	return (
		<div className="w-full mb-8 grow">
			<section className="h-full px-8 ">
				<div className="h-full pb-8 overflow-auto flex flex-col items-center">
					<div className="w-full max-w-screen-xl space-y-4 rounded-md drop-shadow-lg p-8 bg-white">
						<div className="flex justify-between items-center">
							<h1 className="text-xl text-center font-bold">Manual</h1>
							<a
								href={`https://files.choice-metrics.com/NgeneManual.pdf`}
								rel="noopener noreferrer"
								download
							>
								<Button
									onClick={() => null}
									className={`mx-2 drop-shadow font-bold px-4`}
								>
									Download Manual
								</Button>
							</a>
						</div>
						<iframe
							src="https://files.choice-metrics.com/NgeneManual.pdf"
							width="100%"
							height="1200"
						/>
					</div>
				</div>
			</section>
		</div>
	);
};

export default Manual;
