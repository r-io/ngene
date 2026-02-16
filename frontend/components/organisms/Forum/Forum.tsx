import Button from 'components/atoms/Button';

const Forum: React.FC = () => {
	return (
		<div className="w-full mb-8 grow">
			<section className="h-full px-8 ">
				<div className="h-full pb-8 overflow-auto flex flex-col items-center">
					<div className="w-full max-w-screen-xl space-y-4 rounded-md drop-shadow-lg p-8 bg-white">
						<div className="flex justify-between items-center">
							<h1 className="text-xl text-center font-bold">Forum</h1>
							<a
								href={`https://forum.choice-metrics.com/`}
								target="_blank"
								rel="noopener noreferrer"
							>
								<Button
									onClick={() => null}
									className={`mx-2 drop-shadow font-bold px-4`}
								>
									Enter Forum
								</Button>
							</a>
						</div>
						<div className="space-y-4 pt-4 font-inter">
							<div>
								There exists an active forum where registered users and Ngene
								developers engage and assist in using Ngene and stated choice
								experimental design more generally. We encourage all users to
								first find answers in the manual or look for answers by
								searching through the forum before posting any new questions.
								Everyone can read the discussions on the forum, while registered
								users can participate in any of the discussions.
							</div>
							<div>
								Please visit the forum and register yourself by creating a user
								name and password. After registration, please email your user
								name to{' '}
								<a
									className="underline"
									href="mailto:contact@choice-metrics.com"
								>
									contact@choice-metrics.com
								</a>{' '}
								so that we can activate your account. Once activated, you will
								be able to post messages.
							</div>
							<div>
								Note that we answer posts at our discretion. Although it cannot
								be expected that we reply to all posts, we try to assist where
								we can and as quickly as possible (time permitting).
							</div>
							<div>
								Please posts Ngene specific questions in the Ngene forum, and
								more general questions in the Stated choice experimental design
								forum.
							</div>
						</div>
					</div>
				</div>
			</section>
		</div>
	);
};

export default Forum;
