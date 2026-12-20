import styles from "./TestSelectionModalBody.module.css";

function MaterialGroup({ title, sections, sectionId, partNumber, onSectionSelect }) {
    const items = [...sections].sort((a, b) =>
        a.sectionTitle.localeCompare(b.sectionTitle, undefined, {
            numeric: true,
            sensitivity: "base",
        }),
    );

    return (
        <section className={styles.test_section}>
            <h4 className={styles.section_title}>{title}</h4>

            {items.length === 0 ? (
                <p className={styles.no_tests_message}>No materials assigned.</p>
            ) : (
                <div className={styles.test_list}>
                    {items.map((section) => (
                        <button
                            key={section.testId}
                            type="button"
                            className={`${styles.test_item} ${
                                String(sectionId) === String(section.testId)
                                    ? styles.active_test
                                    : ""
                            }`}
                            onClick={() => onSectionSelect(section, partNumber || 1)}
                        >
                            <span className={styles.test_title}>
                                {section.sectionTitle}
                            </span>
                        </button>
                    ))}
                </div>
            )}
        </section>
    );
}

export default function TestSelectionModalBody({
    studentSections,
    teacherSections,
    hasTeacherRole,
    sectionId,
    partNumber,
    onSectionSelect,
}) {
    return (
        <div className={styles.test_selection}>
            <MaterialGroup
                title="Student material"
                sections={studentSections}
                sectionId={sectionId}
                partNumber={partNumber}
                onSectionSelect={onSectionSelect}
            />

            {hasTeacherRole && (
                <MaterialGroup
                    title="Teacher material"
                    sections={teacherSections}
                    sectionId={sectionId}
                    partNumber={partNumber}
                    onSectionSelect={onSectionSelect}
                />
            )}
        </div>
    );
}
