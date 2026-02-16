import Text from 'components/atoms/Text';
import Modal from 'components/molecules/Modal';
import { useState } from 'react';
import { ITutorialVideo, useGetVideosQuery } from 'redux/api/tutorialVideoAPI';


const TutorialVideos: React.FC = () => {
	const { data, isError } = useGetVideosQuery();
	const [activeVideo, setActiveVideo] = useState<ITutorialVideo | null>(null)
	const [showVideo, setShowVideo] = useState(false)

	const handleVideoClick = (video: ITutorialVideo) => {
		setActiveVideo(video);
		setShowVideo(true)
	}

	return (
		<div className="relative w-full mb-8 grow">
			<section className="h-full px-8 ">
				<div className="h-full pb-8 overflow-auto">
					<div
						className="p-8 mx-auto mb-4 bg-white shadow rounded-xl max-w-[1180px]"
					>
						<Text
							className={
								'font-inter !inline-block tracking-normal !text-xl mt-0 mb-6'
							}
							type='semibold'
							color="text-gray-900"
						>
							Tutorial Videos
						</Text>
						<div className='flex flex-wrap gap-4'>
							{data &&
								data.map((video, index) => (
									<div key={index} className='w-[360px] hover:cursor-pointer' onClick={()=>handleVideoClick(video)}>
										<div className="relative w-full shadow pt-[56.25%] overflow-hidden">
											<iframe
												src={video.url}
												className="absolute top-0 bottom-0 height=auto left-0 right-0 w-full h-full rounded pointer-events-none"
												allow="fullscreen; picture-in-picture"
												title={video.title}
											></iframe>
										</div>
										<div className='h-[150px] border rounded-b-md p-4 flex flex-col gap-2 shadow'>
											<Text color='text-gray-900' type='semibold'>{video.title}</Text>
											<Text color="text-gray-500" className="text-sm line-clamp-3">
												{video.description?.length ? video.description : 'This video has no description.'}
											</Text>
										</div>
									</div>
								))}
						</div>
					</div>

					{isError && (
						<p className="flex items-center mt-4 text-xs text-primary">
							There was an error trying to retrieve the tutorial videos.
						</p>
					)}
				</div>
				<Modal backdrop open={showVideo} size='3xl' setOpen={setShowVideo}>
					<div className='w-[360px] sm:w-[720px]'>
						<div className="relative w-full shadow pt-[56.25%] overflow-hidden px-4">
							{
								activeVideo &&
									<iframe
									src={activeVideo.url}
									className="absolute top-0 bottom-0 left-0 right-0 w-full h-full rounded height-auto"
									allow="fullscreen; picture-in-picture"
									title={activeVideo.title}
									></iframe>
							}
						</div>
					</div>
				</Modal>
			</section>
		</div>

	);
};

export default TutorialVideos;
