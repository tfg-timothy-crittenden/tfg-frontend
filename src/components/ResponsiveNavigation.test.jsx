import { afterEach, describe, expect, it, vi } from "vitest";
import {
    cleanup,
    fireEvent,
    render,
    screen,
    within,
} from "@testing-library/react";
import { MemoryRouter, Routes, Route, useLocation } from "react-router-dom";

import MobileHierarchicalNav from "./MobileHierarchicalNav/MobileHierarchicalNav";
import PracticeSection from "./PracticeSection/PracticeSection";
import QuestionToggleSwitch from "./QuestionToggleSwitch/QuestionToggleSwitch";
import TestSelectionModalBody from "./TestSelectionModalBody/TestSelectionModalBody";
import QuestionTabsNavigator from "@/views/CreateSpeakingMaterial/components/QuestionTabsNavigator/QuestionTabsNavigator";
import { ToeflSpeakingFormPage } from "@/views/CreateSpeakingMaterial/components/CreateSpeakingMaterialPresentation/ToeflSpeakingFormPage";

const mocks = vi.hoisted(() => ({
    user: vi.fn(),
    role: vi.fn(),
    summaries: vi.fn(),
    controller: vi.fn(),
}));

vi.mock("react-redux", () => ({
    useSelector: () => mocks.user(),
}));

vi.mock("@/store/auth/authSlice", () => ({
    selectUser: vi.fn(),
}));

vi.mock("@/domain/classrooms/hooks/useClassroomMemberRole", () => ({
    useClassroomMemberRole: mocks.role,
}));

vi.mock("@/components/SideNavBar/useTaskSummaries", () => ({
    useTaskSummaries: mocks.summaries,
}));

vi.mock("@/views/CreateSpeakingMaterial/components/CreateSpeakingMaterialPresentation/useToeflSpeakingFormController", () => ({
    useToeflSpeakingFormController: mocks.controller,
}));

vi.mock("@/views/CreateSpeakingMaterial/components/HeaderActions/HeaderActions", () => ({
    default: () => null,
}));

vi.mock("@/views/CreateSpeakingMaterial/components/Part1ImageStep/Part1ImageStep", () => ({
    default: () => <div>Image editor</div>,
}));

vi.mock("@/views/CreateSpeakingMaterial/components/Part1QuestionsStep/Part1QuestionsStep", () => ({
    default: () => <div>Part 1 editor</div>,
}));

vi.mock("@/views/CreateSpeakingMaterial/components/Part2QuestionsStep/Part2QuestionsStep", () => ({
    default: () => <div>Part 2 editor</div>,
}));

afterEach(() => {
    cleanup();
    vi.clearAllMocks();
});

const root = "/my/classrooms/7";
const questionPath = "/my/classrooms/:id/section/:sectionId/part/:partNumber/question/:questionNumber/*";

function CurrentLocation() {
    return <output data-testid="location">{useLocation().pathname}</output>;
}

function renderRoute(component, path = `${root}/section/10/part/1/question/1/listen`) {
    return render(
        <MemoryRouter initialEntries={[path]}>
            <CurrentLocation />
            <Routes>
                <Route path="/my/classrooms/:id" element={component} />
                <Route path={questionPath} element={component} />
            </Routes>
        </MemoryRouter>,
    );
}

const studentSections = [
    { testId: 10, sectionTitle: "Test 10" },
    { testId: 2, sectionTitle: "Test 2" },
];

const teacherSections = [
    { testId: 20, sectionTitle: "Teacher test" },
];

describe("Responsive classroom navigation", () => {
    it("renders all eleven question links and preserves the listening mode", () => {
        renderRoute(
            <QuestionToggleSwitch extraAction={<button>Tests</button>} />,
        );

        const links = screen.getAllByRole("link");

        expect(links).toHaveLength(11);
        expect(links[0]).toHaveAttribute("aria-current", "page");
        expect(links[7]).toHaveAttribute(
            "href",
            `${root}/section/10/part/2/question/1/listen`,
        );
        expect(screen.getByRole("button", { name: "Tests" })).toBeVisible();
    });

    it("uses instructions when no question mode is specified", () => {
        renderRoute(
            <QuestionToggleSwitch />,
            `${root}/section/10/part/2/question/1`,
        );

        expect(screen.getAllByRole("link")[7]).toHaveAttribute(
            "href",
            `${root}/section/10/part/2/question/1/instructions`,
        );
    });

    it("allows teachers to select teacher material before choosing a test", () => {
        mocks.user.mockReturnValue({ id: 5 });
        mocks.role.mockReturnValue({ data: "TEACHER" });
        mocks.summaries.mockReturnValue({
            student: studentSections,
            teacher: teacherSections,
        });

        renderRoute(<MobileHierarchicalNav />, root);

        expect(screen.queryAllByRole("link")).toHaveLength(0);

        fireEvent.click(screen.getByRole("button", { name: "View all tests" }));

        expect(screen.getByText("Student material")).toBeVisible();
        expect(screen.getByText("Teacher material")).toBeVisible();

        fireEvent.click(screen.getByRole("button", { name: "Teacher test" }));

        expect(screen.getByTestId("location")).toHaveTextContent(
            `${root}/section/20/part/1/question/1`,
        );
        expect(screen.queryByText("Select Test")).not.toBeInTheDocument();
    });

    it("shows only student material to students with a selected test", () => {
        mocks.user.mockReturnValue({ userId: 5 });
        mocks.role.mockReturnValue({ data: "STUDENT" });
        mocks.summaries.mockReturnValue({
            student: studentSections,
            teacher: teacherSections,
        });

        renderRoute(
            <MobileHierarchicalNav />,
            `${root}/section/10/part/2/question/1/listen`,
        );

        expect(screen.getAllByRole("link")).toHaveLength(11);
        expect(mocks.role).toHaveBeenCalledWith(7, 5);

        fireEvent.click(screen.getByRole("button", { name: "View all tests" }));

        expect(screen.queryByText("Teacher material")).not.toBeInTheDocument();

        fireEvent.click(screen.getByRole("button", { name: "Test 2" }));

        expect(screen.getByTestId("location")).toHaveTextContent(
            `${root}/section/2/part/2/question/1`,
        );
    });

    it("supports the member identifier fallback", () => {
        mocks.user.mockReturnValue({ memberId: 5 });
        mocks.role.mockReturnValue({ data: "STUDENT" });
        mocks.summaries.mockReturnValue({ student: [], teacher: [] });

        renderRoute(<MobileHierarchicalNav />, root);

        expect(mocks.role).toHaveBeenCalledWith(7, 5);
    });
});

describe("Material selection", () => {
    it("sorts titles numerically and preserves the current part", () => {
        const onSelect = vi.fn();

        render(
            <TestSelectionModalBody
                studentSections={studentSections}
                teacherSections={teacherSections}
                hasTeacherRole={true}
                sectionId="10"
                partNumber="2"
                onSectionSelect={onSelect}
            />,
        );

        const buttons = screen.getAllByRole("button");

        expect(buttons[0]).toHaveTextContent("Test 2");
        expect(buttons[1]).toHaveTextContent("Test 10");

        fireEvent.click(buttons[0]);

        expect(onSelect).toHaveBeenCalledWith(studentSections[1], "2");
    });

    it("displays an empty-state message", () => {
        render(
            <TestSelectionModalBody
                studentSections={[]}
                teacherSections={[]}
                hasTeacherRole={false}
                onSectionSelect={vi.fn()}
            />,
        );

        expect(screen.getByText("No materials assigned.")).toBeVisible();
        expect(screen.queryByText("Teacher material")).not.toBeInTheDocument();
    });
});

describe("Practice section", () => {
    it("renders a consistent heading, loading indicator and content", () => {
        renderRoute(
            <PracticeSection
                title="Listen and Repeat"
                loading={true}
                mode="LISTEN"
                modeEnum={{ LISTEN: "LISTEN", SPEAK: "SPEAK" }}
            >
                <div>Practice content</div>
            </PracticeSection>,
        );

        expect(screen.getByRole("heading", {
            name: "Listen and Repeat",
        })).toBeVisible();

        expect(screen.getByText("Loading test").closest("[role=status]")).toBeInTheDocument();
        expect(screen.getByText("Practice content")).toBeVisible();
    });
});

describe("Question tracker", () => {
    it("distinguishes selected and completed questions", () => {
        const onSelect = vi.fn();
        const onNext = vi.fn();
        const onPrev = vi.fn();

        const props = {
            totalQuestions: 3,
            completion: [true, false, true],
            onSelect,
            onNext,
            onPrev,
            navAriaLabel: "Questions",
            questionAriaLabelPrefix: "question",
        };

        const { rerender } = render(
            <QuestionTabsNavigator {...props} currentIndex={0} />,
        );

        expect(screen.getByRole("heading")).toHaveTextContent("Question 1 of 3");

        const nav = screen.getByRole("navigation", { name: "Questions" });

        expect(within(nav).getByRole("button", {
            name: "Go to question 1, completed",
        })).toHaveAttribute("aria-current", "step");

        expect(screen.getByRole("button", {
            name: "Previous question",
        })).toBeDisabled();

        fireEvent.click(screen.getByRole("button", { name: "Next question" }));
        expect(onNext).toHaveBeenCalledOnce();

        fireEvent.click(within(nav).getByRole("button", {
            name: "Go to question 2",
        }));
        expect(onSelect).toHaveBeenCalledWith(1);

        rerender(<QuestionTabsNavigator {...props} currentIndex={2} />);

        expect(screen.getByRole("button", {
            name: "Next question",
        })).toBeDisabled();

        fireEvent.click(screen.getByRole("button", { name: "Previous question" }));
        expect(onPrev).toHaveBeenCalledOnce();
    });
});

describe("Material editor progress", () => {
    function configureStep(step, canPublish = false) {
        const controller = {
            isMaterialDetails: step === 1,
            isPart1Image: step === 2,
            isPart1Questions: step === 3,
            isPart2Questions: step === 4,
            form: {
                register: () => ({ name: "title" }),
            },
            state: {
                can: ({ type }) => type === "PUBLISH" ? canPublish : true,
            },
            headerActions: {},
            nextStep: vi.fn(),
            publish: vi.fn(),
        };

        mocks.controller.mockReturnValue(controller);
        return controller;
    }

    it.each([
        [1, "Material details"],
        [2, "Part 1 image"],
        [3, "Part 1 questions"],
        [4, "Part 2 questions"],
    ])("displays progress for step %i", (step, label) => {
        configureStep(step);

        render(<ToeflSpeakingFormPage />);

        expect(screen.getByRole("heading", {
            name: "Create material",
        })).toBeVisible();
        expect(screen.getByText(`Step ${step} of 4`)).toBeVisible();
        expect(screen.getAllByText(label).length).toBeGreaterThan(0);

        if (step === 4) {
            expect(screen.getByRole("button", {
                name: "Publish",
            })).toBeDisabled();
        } else {
            expect(screen.queryByRole("button", {
                name: "Publish",
            })).not.toBeInTheDocument();
        }
    });

    it("allows publishing when the form controller permits it", () => {
        const controller = configureStep(4, true);

        render(<ToeflSpeakingFormPage materialId={13} />);

        expect(screen.getByRole("heading", {
            name: "Edit material",
        })).toBeVisible();

        fireEvent.click(screen.getByRole("button", { name: "Publish" }));

        expect(controller.publish).toHaveBeenCalledOnce();
    });
});
