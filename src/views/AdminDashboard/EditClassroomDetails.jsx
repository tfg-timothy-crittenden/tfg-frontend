import { useState } from "react";
import Modal from "@/components/Modal/Modal";
import { useUpdateClassroomDetails } from "@/domain/classrooms/hooks/useUpdateClassroomDetails";
import styles from "./EditClassroomDetails.module.css";

export default function EditClassroomDetails({ classroom, onClose, onSaved }) {
    const [name, setName] = useState(classroom.name);
    const [description, setDescription] = useState(classroom.description ?? "");
    const [error, setError] = useState("");
    const mutation = useUpdateClassroomDetails();

    const handleClose = () => {
        if (!mutation.isPending) onClose();
    };

    const handleSubmit = async (event) => {
        event.preventDefault();
        setError("");

        if (!name.trim()) {
            setError("Class name is required.");
            return;
        }

        try {
            await mutation.mutateAsync({
                classroomId: classroom.id,
                name: name.trim(),
                description: description.trim() || undefined,
            });
            await onSaved();
        } catch {
            setError("Could not save classroom details. Please try again.");
        }
    };

    return (
        <Modal modalTitle="Edit class" closeModal={handleClose}>
            <form className={styles.form} onSubmit={handleSubmit}>
                <label htmlFor="edit-classroom-name">Class name</label>
                <input
                    id="edit-classroom-name"
                    value={name}
                    onChange={(event) => setName(event.target.value)}
                    required
                    maxLength={255}
                    disabled={mutation.isPending}
                />

                <label htmlFor="edit-classroom-description">Description</label>
                <textarea
                    id="edit-classroom-description"
                    value={description}
                    onChange={(event) => setDescription(event.target.value)}
                    maxLength={255}
                    rows={3}
                    disabled={mutation.isPending}
                />

                {error && <p role="alert">{error}</p>}

                <div className={styles.actions}>
                    <button
                        type="button"
                        onClick={handleClose}
                        disabled={mutation.isPending}
                    >
                        Cancel
                    </button>

                    <button type="submit" disabled={mutation.isPending}>
                        {mutation.isPending ? "Saving..." : "Save changes"}
                    </button>
                </div>
            </form>
        </Modal>
    );
}
