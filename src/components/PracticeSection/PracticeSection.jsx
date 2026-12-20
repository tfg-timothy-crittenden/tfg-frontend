import ToggleSwitch from "@/components/ToggleSwitch/ToggleSwitch";
import TopLoadingBar from "@/components/TopLoadingBar/TopLoadingBar";
import styles from "./PracticeSection.module.css";

export default function PracticeSection({
    title,
    loading,
    mode,
    modeEnum,
    children,
}) {
    return (
        <section className={styles.section}>
            <TopLoadingBar loading={loading} />

            <h1 className={styles.title}>{title}</h1>

            <ToggleSwitch mode={mode} modeEnum={modeEnum} />

            {children}
        </section>
    );
}
