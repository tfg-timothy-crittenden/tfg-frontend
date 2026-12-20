import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
    cleanup,
    fireEvent,
    render,
    screen,
    waitFor,
} from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

import EditClassroomDetails from "./EditClassroomDetails";
import AdminClasses from "./AdminClasses";

const { updateClassroomDetails, getAllClassroomSummaries } = vi.hoisted(() => ({
    updateClassroomDetails: vi.fn(),
    getAllClassroomSummaries: vi.fn(),
}));

vi.mock(
    "@/generated/classroom-api/classroom-controller/classroom-controller",
    () => ({
        getClassroomController: () => ({
            updateClassroomDetails,
            getAllClassroomSummaries,
        }),
    }),
);

vi.mock("@/domain/users/api/userApi", () => ({
    getAllTeachers: async () => [],
}));

const classroom = {
    id: 7,
    name: "Original class",
    description: "Original description",
    createdAt: "2026-12-20T12:00:00Z",
    updatedAt: "2026-12-20T12:00:00Z",
    studentCount: 2,
    materialCount: 1,
    teachers: [],
};

function renderWithClient(component) {
    const client = new QueryClient({
        defaultOptions: {
            queries: { retry: false },
            mutations: { retry: false },
        },
    });

    return render(
        <QueryClientProvider client={client}>
            {component}
        </QueryClientProvider>,
    );
}

function renderForm(initialClassroom = classroom) {
    const onSaved = vi.fn();
    const onClose = vi.fn();

    renderWithClient(
        <EditClassroomDetails
            classroom={initialClassroom}
            onSaved={onSaved}
            onClose={onClose}
        />,
    );

    return { onSaved, onClose };
}

beforeEach(() => {
    vi.resetAllMocks();
    updateClassroomDetails.mockResolvedValue(undefined);
    getAllClassroomSummaries.mockResolvedValue([classroom]);
});

afterEach(cleanup);

describe("Classroom details editing", () => {
    it("prepopulates existing classroom details", () => {
        renderForm();

        expect(screen.getByLabelText("Class name").value)
            .toBe("Original class");
        expect(screen.getByLabelText("Description").value)
            .toBe("Original description");
    });

    it("saves updated classroom details", async () => {
        const { onSaved } = renderForm();

        fireEvent.change(screen.getByLabelText("Class name"), {
            target: { value: " Updated class " },
        });

        fireEvent.change(screen.getByLabelText("Description"), {
            target: { value: " New description " },
        });

        fireEvent.click(screen.getByRole("button", { name: "Save changes" }));

        await waitFor(() => {
            expect(onSaved).toHaveBeenCalledOnce();
        });

        expect(updateClassroomDetails).toHaveBeenCalledWith(7, {
            name: "Updated class",
            description: "New description",
        });
    });

    it("allows the description to be cleared", async () => {
        const { onSaved } = renderForm();

        fireEvent.change(screen.getByLabelText("Description"), {
            target: { value: "" },
        });

        fireEvent.click(screen.getByRole("button", { name: "Save changes" }));

        await waitFor(() => {
            expect(onSaved).toHaveBeenCalledOnce();
        });

        expect(updateClassroomDetails).toHaveBeenCalledWith(7, {
            name: "Original class",
            description: undefined,
        });
    });

    it("rejects whitespace-only classroom names", async () => {
        renderForm();

        fireEvent.change(screen.getByLabelText("Class name"), {
            target: { value: "   " },
        });

        fireEvent.click(screen.getByRole("button", { name: "Save changes" }));

        expect(await screen.findByRole("alert")).toBeTruthy();
        expect(updateClassroomDetails).not.toHaveBeenCalled();
    });

    it("displays an error if saving fails", async () => {
        updateClassroomDetails.mockRejectedValueOnce(new Error("Server error"));

        const { onSaved } = renderForm();

        fireEvent.click(screen.getByRole("button", { name: "Save changes" }));

        expect(await screen.findByRole("alert")).toBeTruthy();
        expect(onSaved).not.toHaveBeenCalled();
    });

    it("cancels without saving", () => {
        const { onClose } = renderForm();

        fireEvent.click(screen.getByRole("button", { name: "Cancel" }));

        expect(onClose).toHaveBeenCalledOnce();
        expect(updateClassroomDetails).not.toHaveBeenCalled();
    });

    it("opens the admin editing form and refreshes the classroom list", async () => {
        const { container } = renderWithClient(<AdminClasses />);

        await screen.findByText("Original class");

        getAllClassroomSummaries.mockResolvedValue([{
            ...classroom,
            name: "Updated class",
        }]);

        fireEvent.click(container.querySelector("svg.lucide-ellipsis-vertical"));
        fireEvent.click(screen.getByRole("button", { name: "Edit Class" }));

        fireEvent.change(screen.getByLabelText("Class name"), {
            target: { value: "Updated class" },
        });

        fireEvent.click(screen.getByRole("button", { name: "Save changes" }));

        await screen.findByText("Updated class");

        await waitFor(() => {
            expect(screen.queryByLabelText("Class name")).toBeNull();
        });
    });
});
