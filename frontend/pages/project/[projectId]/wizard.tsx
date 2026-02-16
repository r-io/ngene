import Button from 'components/atoms/Button';
import IconImage from 'components/molecules/IconImage';
import WizardContainer from 'components/molecules/WizardContainer';
import WizardSetupSteps from 'components/molecules/WizardSetupSteps';
import ExperimentSidebar from 'components/organisms/ExperimentSidebar';
import Layout from 'components/organisms/Layout';
import WizardStep1 from 'components/organisms/WizardStep1';
import Wand from 'public/wand-2.svg';
import { useState } from 'react';

const Wizard = () => {
	const [currentStep, setCurrentStep] = useState(1);

	const handleBackButton = () => {
		setCurrentStep((prevState) => prevState - 1);
	};

	const handleNextButton = () => {
		setCurrentStep((prevState) => prevState + 1);
	};

	return (
		<Layout>
			<div className="flex flex-col w-full h-full grow">
				<div className="flex grow">
					<ExperimentSidebar />
					<div className="bg-[#F9FAFB] w-full">
						<div className="flex flex-row mx-auto w-60 h-9 rounded-t-lg bg-[#F9FAFB] -mt-8 text-gray-900 justify-center items-center">
							<IconImage
								icon={Wand}
								className="text-gray-900 stroke-gray-900"
							/>
							SETUP WIZARD
						</div>
						<div className="py-8 grid grid-cols-3">
							<div className="col-start-2">
								<WizardSetupSteps activeStep={currentStep} />
							</div>

							<div className="flex items-center justify-end gap-2">
								<Button
									className="font-bold"
									type="secondary"
									onClick={handleBackButton}
									navigate="previous"
									isDisabled={currentStep === 1}
									size="lg"
								>
									Back
								</Button>
								<Button
									className="mr-10 font-bold bg-red-400"
									type="primary"
									navigate="next"
									onClick={handleNextButton}
									isDisabled={currentStep === 5}
									size="lg"
								>
									Next
								</Button>
							</div>
						</div>
						<WizardContainer heading="Set Alternatives">
							<WizardStep1 />
						</WizardContainer>
					</div>
				</div>
			</div>
		</Layout>
	);
};

export default Wizard;
