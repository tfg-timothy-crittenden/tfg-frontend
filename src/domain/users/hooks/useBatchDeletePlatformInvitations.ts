import { useMutation, useQueryClient } from "@tanstack/react-query";

import { batchDeletePlatformInvitations } from "../api/userApi";
import { pendingTeacherInvitationsQueryKey } from "./usePendingTeacherInvitations";

export function useBatchDeletePlatformInvitations() {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: batchDeletePlatformInvitations,
		onSuccess: () => {
			void queryClient.invalidateQueries({
				queryKey: pendingTeacherInvitationsQueryKey(),
			});
		},
	});
}
