import Part1ImageStep from "@/views/CreateSpeakingMaterial/components/Part1ImageStep/Part1ImageStep";
import Part1QuestionsStep from "@/views/CreateSpeakingMaterial/components/Part1QuestionsStep/Part1QuestionsStep";
import Part2QuestionsStep from "@/views/CreateSpeakingMaterial/components/Part2QuestionsStep/Part2QuestionsStep";
import HeaderActions from "@/views/CreateSpeakingMaterial/components/HeaderActions/HeaderActions";
import { useToeflSpeakingFormController } from "./useToeflSpeakingFormController";
import styles from "./ToeflSpeakingFormPage.module.css";

export function ToeflSpeakingFormPage({
	materialId,
}: { materialId?: number } = {}) {
	const controller = useToeflSpeakingFormController(materialId);
	const { form, state } = controller;
	// const { context } = controller; // Debug only

	//Step states
	const {
		isMaterialDetails,
		isPart1Image,
		isPart1Questions,
		isPart2Questions,
	} = controller;

	const currentStep = isPart2Questions ? 4
		: isPart1Questions ? 3
		: isPart1Image ? 2 : 1;

	const stepLabels = [
		"Material details",
		"Part 1 image",
		"Part 1 questions",
		"Part 2 questions",
	];

	const canPublish = state.can({ type: "PUBLISH" });

	return (
		<form className={styles.page}>
			<header className={styles.pageHeader}>
				<h1 className={styles.pageTitle}>
					{materialId ? "Edit material" : "Create material"}
				</h1>
				<div className={styles.progressLabels}>
					<span>Step {currentStep} of 4</span>
					<span>{stepLabels[currentStep - 1]}</span>
				</div>
				<div className={styles.progressTrack} aria-hidden="true">
					{[1, 2, 3, 4].map((step) => (
						<span
							key={step}
							className={step <= currentStep
								? styles.progressActive : undefined}
						/>
					))}
				</div>
			</header>
			<HeaderActions actions={controller.headerActions} />

			{/* Debug information
<pre className={styles.debugPanel}>
				{JSON.stringify(state.value, null, 2)}
			</pre>
			<pre className={styles.debugPanel}>
				{JSON.stringify(context, null, 2)}
			</pre>
*/}

			{/* Material Details */}
			{isMaterialDetails && (
				<div className={styles.step}>
					<h2 className={styles.stepTitle}>Material details</h2>
					<label className={styles.field}>
						Title
						<input
							className={styles.input}
							{...form.register("title")}
							placeholder="Material title"
						/>
					</label>
					<div className={styles.stepNav}>
						<button
							type="button"
							className={`${styles.btn} ${styles.btnPrimary}`}
							onClick={controller.nextStep}
							disabled={!state.can({ type: "NEXT_STEP" })}
						>
							Next →
						</button>
					</div>
				</div>
			)}

			{/* Part 1 Image */}
			{isPart1Image && <Part1ImageStep controller={controller} />}

			{/* Part 1 Questions */}
			{isPart1Questions && <Part1QuestionsStep controller={controller} />}

			{/* Part 2 Questions */}
			{isPart2Questions && <Part2QuestionsStep controller={controller} />}

			{(isPart2Questions || canPublish) && (
			<div className={styles.globalActions}>
				<button
					type="button"
					className={`${styles.btn} ${styles.btnSuccess}`}
					onClick={controller.publish}
					disabled={!canPublish}
				>
					Publish
				</button>
			</div>
			)}
		</form>
	);
}
