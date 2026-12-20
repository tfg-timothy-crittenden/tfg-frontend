import { useMutation, useQueryClient } from "@tanstack/react-query";
import { updateClassroomDetails } from "../api/classroomApi";

type UpdateClassroomDetailsInput = {
    classroomId: number;
    name: string;
    description?: string;
};

export function useUpdateClassroomDetails() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: ({ classroomId, name, description }: UpdateClassroomDetailsInput) =>
            updateClassroomDetails(classroomId, name, description),

        onSuccess: () => {
            void queryClient.invalidateQueries({ queryKey: ["classrooms"] });
        },
    });
}
