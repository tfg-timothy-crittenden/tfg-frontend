import { Check, ChevronLeft, ChevronRight } from "lucide-react";
import styles from "./QuestionTabsNavigator.module.css";

const QuestionTabsNavigator = ({
    totalQuestions,
    currentIndex,
    onPrev,
    onNext,
    onSelect,
    completion = [],
    navAriaLabel,
    questionAriaLabelPrefix,
}) => {
    return (
        <section className={styles.container}>
            <div className={styles.header}>
                <h2 className={styles.heading} aria-live="polite">
                    Question {currentIndex + 1} of {totalQuestions}
                </h2>

                <div className={styles.arrows}>
                    <button
                        type="button"
                        aria-label={`Previous ${questionAriaLabelPrefix}`}
                        onClick={onPrev}
                        disabled={currentIndex === 0}
                    >
                        <ChevronLeft size={22} />
                    </button>

                    <button
                        type="button"
                        aria-label={`Next ${questionAriaLabelPrefix}`}
                        onClick={onNext}
                        disabled={currentIndex === totalQuestions - 1}
                    >
                        <ChevronRight size={22} />
                    </button>
                </div>
            </div>

            <nav className={styles.questions} aria-label={navAriaLabel}>
                {Array.from({ length: totalQuestions }, (_, idx) => (
                    <button
                        key={idx}
                        type="button"
                        className={[
                            styles.question,
                            completion[idx] ? styles.completed : "",
                            idx === currentIndex ? styles.active : "",
                        ].join(" ")}
                        onClick={() => onSelect(idx)}
                        aria-current={idx === currentIndex ? "step" : undefined}
                        aria-label={`Go to ${questionAriaLabelPrefix} ${idx + 1}${completion[idx] ? ", completed" : ""}`}
                    >
                        <span className={styles.number}>
                            {idx + 1}
                            {completion[idx] && (
                                <Check
                                    size={12}
                                    className={styles.check}
                                    aria-hidden="true"
                                />
                            )}
                        </span>
                        <span className={styles.indicator} />
                    </button>
                ))}
            </nav>
        </section>
    );
};

export default QuestionTabsNavigator;
