import { describe, it, expect, vi } from "vitest";
import { renderHook, waitFor } from "@testing-library/react";

import { useToeflSpeakingPersistence } from "@/views/CreateSpeakingMaterial/components/CreateSpeakingMaterialPresentation/useToeflSpeakingPersistence";

const { generatePresignedUrl } = vi.hoisted(() => ({
    generatePresignedUrl: vi.fn(),
}));

vi.mock("@/domain/materials/api/materialApi", () => ({
    generatePresignedUrl,
}));

vi.mock("@/domain/materials/hooks/useSpeakingSectionForEdit", () => ({
    useSpeakingSectionForEdit: () => ({
        isSuccess: true,
        isError: false,
        data: {
            materialId: 123,
            status: "DRAFT",
            partImageStorageKey: "speaking/image.png",
            questions: [],
            part2Questions: [],
        },
    }),
}));

vi.mock("@/domain/materials/hooks/useSaveSpeakingSectionDraft", () => ({
    useSaveSpeakingSectionDraft: () => ({}),
}));

vi.mock("@/domain/materials/hooks/useUpdateSpeakingSection", () => ({
    useUpdateSpeakingSection: () => ({}),
}));

vi.mock("@/domain/materials/hooks/usePublishSpeakingSection", () => ({
    usePublishSpeakingSection: () => ({}),
}));

describe("Material persistence error handling", () => {
    it("notifies the workflow when presigned URL generation fails", async () => {
        generatePresignedUrl.mockRejectedValueOnce(
            new Error("Storage unavailable")
        );

        const workflow = {
            loadFailed: vi.fn(),
            loadSucceeded: vi.fn(),
            syncCompletion: vi.fn(),
        };

        const form = {
            reset: vi.fn(),
            getValues: vi.fn(),
        };

        renderHook(() => useToeflSpeakingPersistence({
            materialId: 123,
            workflow,
            form,
            router: {},
        }));

        await waitFor(() => {
            expect(workflow.loadFailed).toHaveBeenCalledWith(
                "Could not load material"
            );
        });

        expect(workflow.loadSucceeded).not.toHaveBeenCalled();
        expect(form.reset).not.toHaveBeenCalled();
    });
});
