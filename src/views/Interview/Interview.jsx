import useListenSpeakTask from "@/hooks/useListenSpeakTask";
import PracticeSection from "@/components/PracticeSection/PracticeSection";
import TaskResponseControls from "@/components/TaskResponseControls/TaskResponseControls";
import styles from "./interview.module.css";

const Interview = () => {
	const { mode, modeEnum, time, testData, loading, questionAudioUrl } =
		useListenSpeakTask(45);

	const transcript = testData?.transcriptText || testData?.transcript || "";

	return (
		<PracticeSection
            title="Answer the interviewer's question"
            loading={loading}
            mode={mode}
            modeEnum={modeEnum}
        >
			<div className={styles.content_container}>
				<div className={styles.image_container}>
					<img
						className={styles.interviewer_image}
						src="/assets/interviewer_image.png"
						alt="Interviewer"
					/>
				</div>
				{loading ? (
					<p className={styles.loading_state}>Loading test...</p>
				) : (
					<TaskResponseControls
						mode={mode}
						modeEnum={modeEnum}
						time={time}
						questionAudioUrl={questionAudioUrl}
						transcript={transcript}
					/>
				)}
			</div>
		</PracticeSection>
	);
};

export default Interview;
