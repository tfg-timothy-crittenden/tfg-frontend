import React from "react";
import { describe, it, expect, vi, beforeEach } from "vitest";
import { renderHook, act, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

import { useAssignTeachersToClassroom } from "@/domain/classrooms/hooks/useAssignTeachersToClassroom";
import { useBatchDeleteClassrooms } from "@/domain/classrooms/hooks/useBatchDeleteClassrooms";
import { useCreateClassroom } from "@/domain/classrooms/hooks/useCreateClassroom";
import { useDeleteClassroom } from "@/domain/classrooms/hooks/useDeleteClassroom";
import { useJoinClassroom } from "@/domain/classrooms/hooks/useJoinClassroom";
import { useRemoveMemberFromClassroom } from "@/domain/classrooms/hooks/useRemoveMemberFromClassroom";

import { useDeleteSpeakingSection } from "@/domain/materials/hooks/useDeleteSpeakingSection";
import { usePublishSpeakingSection } from "@/domain/materials/hooks/usePublishSpeakingSection";
import { useSaveSpeakingSectionDraft } from "@/domain/materials/hooks/useSaveSpeakingSectionDraft";
import { useUpdateSpeakingSection } from "@/domain/materials/hooks/useUpdateSpeakingSection";
import { useUploadSpeakingSection } from "@/domain/materials/hooks/useUploadSpeakingSection";

import { useBatchDeletePlatformInvitations } from "@/domain/users/hooks/useBatchDeletePlatformInvitations";
import { useRemoveTeacherRole } from "@/domain/users/hooks/useRemoveTeacherRole";
import { useResendPlatformInvitation } from "@/domain/users/hooks/useResendPlatformInvitation";

import { useTaskSummaries } from "@/components/SideNavBar/useTaskSummaries";

const { api, getMaterials } = vi.hoisted(() => ({
    api: vi.fn(),
    getMaterials: vi.fn(),
}));

vi.mock("@/domain/classrooms/api/classroomApi", () => ({
    assignTeachersToClass: api,
    batchDeleteClassrooms: api,
    createClassroom: api,
    deleteClassroom: api,
    joinClassroomByCode: api,
    removeMemberFromClassroom: api,
    fetchClassroomsForUser: api,
    getAllClassroomsForAdmin: api,
    getClassroomMaterialsByRole: getMaterials,
}));

vi.mock("@/domain/materials/api/materialApi", () => ({
    deleteSpeakingSection: api,
    publishSpeakingSection: api,
    saveSpeakingSectionDraft: api,
    updateSpeakingSection: api,
    uploadSpeakingSection: api,
    getAllSpeakingSectionSummaries: api,
    getDraftSpeakingSectionSummaries: api,
    getSpeakingSectionForEdit: api,
}));

vi.mock("@/domain/users/api/userApi", () => ({
    batchDeletePlatformInvitations: api,
    removeTeacherRole: api,
    resendPlatformInvitation: api,
    getAllTeachers: api,
    getPendingTeacherInvitations: api,
}));

const admin = ["classrooms", "admin", "all"];
const member = ["classrooms", "member", 7];
const sections = ["speaking-sections", "all"];
const drafts = ["speaking-sections", "drafts"];
const edit = ["speaking-sections", 42, "edit"];
const teachers = ["users", "teachers", "all"];
const invitations = ["users", "platform-invitations", "teachers", "pending"];

const keys = [
    admin, member, sections, drafts, edit, teachers, invitations,
];

beforeEach(() => {
    api.mockReset().mockResolvedValue({});
    getMaterials.mockReset();
});

describe("Cache invalidation after successful mutations", () => {
    const cases = [
        ["assign teachers", useAssignTeachersToClassroom, [], { classroomId: 1, teachers: [] }, [admin]],
        ["batch delete classrooms", useBatchDeleteClassrooms, [7], [1, 2], [member]],
        ["create classroom", useCreateClassroom, [7], { name: "Test classroom" }, [member, admin]],
        ["delete classroom", useDeleteClassroom, [7], 1, [member]],
        ["join classroom", useJoinClassroom, [7], "ABC123", [member]],
        ["remove member", useRemoveMemberFromClassroom, [], { classroomId: 1, userId: 7 }, [admin]],
        ["delete section", useDeleteSpeakingSection, [], 42, [sections, drafts]],
        ["publish section", usePublishSpeakingSection, [], 42, [sections, drafts, edit]],
        ["save draft", useSaveSpeakingSectionDraft, [], new FormData(), [drafts, sections]],
        ["update section", useUpdateSpeakingSection, [], { materialId: 42, formData: new FormData() }, [edit]],
        ["upload section", useUploadSpeakingSection, [], new FormData(), [sections, drafts]],
        ["delete invitations", useBatchDeletePlatformInvitations, [], [1, 2], [invitations]],
        ["remove teacher role", useRemoveTeacherRole, [], 7, [teachers]],
        ["resend invitation", useResendPlatformInvitation, [], 1, [invitations]],
    ];

    it.each(cases)("%s invalidates the appropriate queries", async (
        _name, hook, args, input, expectedKeys
    ) => {
        const client = new QueryClient({
            defaultOptions: {
                queries: { retry: false },
                mutations: { retry: false },
            },
        });

        for (const key of keys) {
            client.setQueryData(key, []);
        }

        const wrapper = ({ children }) => (
            <QueryClientProvider client={client}>
                {children}
            </QueryClientProvider>
        );

        const { result, unmount } = renderHook(
            () => hook(...args),
            { wrapper },
        );

        try {
            await act(async () => {
                await result.current.mutateAsync(input);
            });

            expect(api).toHaveBeenCalledTimes(1);

            for (const key of keys) {
                expect(
                    client.getQueryState(key).isInvalidated
                ).toBe(expectedKeys.includes(key));
            }
        } finally {
            unmount();
            client.clear();
        }
    });
});

describe("Classroom task summaries", () => {
    it("loads both student and teacher materials for teachers", async () => {
        getMaterials.mockImplementation(async (_id, role) =>
            role === "STUDENT"
                ? [{ id: 1, name: "Student material" }]
                : [{ id: 2, name: "Teacher material" }],
        );

        const { result } = renderHook(() => useTaskSummaries(7, true));

        await waitFor(() => {
            expect(result.current.student[0]?.testId).toBe(1);
            expect(result.current.teacher[0]?.testId).toBe(2);
        });

        expect(getMaterials).toHaveBeenCalledWith(7, "STUDENT");
        expect(getMaterials).toHaveBeenCalledWith(7, "TEACHER");
    });

    it("loads only student materials for students", async () => {
        getMaterials.mockResolvedValue([{ id: 1, name: "Student material" }]);

        const { result } = renderHook(() => useTaskSummaries(7, false));

        await waitFor(() => {
            expect(result.current.student[0]?.testId).toBe(1);
        });

        expect(result.current.teacher).toEqual([]);
        expect(getMaterials).not.toHaveBeenCalledWith(7, "TEACHER");
    });
});
