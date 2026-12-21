// src/components/MobileHierarchicalNav/MobileHierarchicalNav.jsx
import { useSelector } from "react-redux";
import { selectUser } from "@/store/auth/authSlice";
import { useClassroomMemberRole } from "@/domain/classrooms/hooks/useClassroomMemberRole";
import { useTaskSummaries } from "@/components/SideNavBar/useTaskSummaries";
import { useParams, useNavigate } from "react-router-dom";
import { List } from "lucide-react";
import Modal from "@/components/Modal/Modal";
import useModal from "@/components/Modal/useModal";
import QuestionToggleSwitch from "@/components/QuestionToggleSwitch/QuestionToggleSwitch";
import TestSelectionModalBody from "@/components/TestSelectionModalBody/TestSelectionModalBody";
import { buildRoute } from "@/app/routes/routeConfig";
import styles from "./MobileHierarchicalNav.module.css";

const MobileHierarchicalNav = () => {
	const { id: classroomId, sectionId, partNumber } = useParams();
	const navigate = useNavigate();
	const { modalRef, isOpen, openModal, closeModal } = useModal();

    const user = useSelector(selectUser);
    const userId = user?.id || user?.userId || user?.memberId;

    const { data: memberRole } = useClassroomMemberRole(
        Number(classroomId) || undefined,
        userId,
    );

    const { student, teacher } = useTaskSummaries(
        classroomId,
        memberRole === "TEACHER",
    );

	const handleTestsClick = () => {
		openModal();
	};

	const handleSectionSelect = (section, part) => {
		closeModal();
		void navigate(buildRoute.sectionPart(classroomId, section.testId, part));
	};

    const testsButton = (
<button
							className={`${styles.nav_item} ${styles.tests_button}`}
							onClick={handleTestsClick}
							aria-label="View all tests"
						>
							<List size={20} />
							<span className={styles.nav_label}>Tests</span>
						</button>
    );

	return (
		<>
			{/* Main Navigation Container */}
			<div className={styles.mobile_nav_container}>
				{/* Parts Navigation */}
				<div className={styles.parts_nav}>
					<div
						className={`${styles.nav_container} ${
							!sectionId ? styles.centered : styles.spread
						}`}
					>
						{/* Question Toggle - Only show when test is selected */}
						{sectionId && (
							<div
								className={`${styles.question_toggle_wrapper} ${styles.slide_in}`}
							>
								<QuestionToggleSwitch extraAction={testsButton} />
							</div>
						)}

						{!sectionId && testsButton}
					</div>
				</div>
			</div>

			{/* Modal remains the same */}
			{isOpen && (
				<Modal
					modalRef={modalRef}
					closeModal={closeModal}
					modalTitle="Select Test"
				>
					<TestSelectionModalBody
						studentSections={student}
                        teacherSections={teacher}
                        hasTeacherRole={memberRole === "TEACHER"}
						partNumber={partNumber}
						sectionId={sectionId}
						onSectionSelect={handleSectionSelect}
					/>
				</Modal>
			)}
		</>
	);
};

export default MobileHierarchicalNav;
