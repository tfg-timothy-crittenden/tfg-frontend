import { renderHook } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it, vi } from "vitest";
import useListenSpeakTask from "./useListenSpeakTask";

vi.mock("@/domain/materials/api/materialApi", () => ({
	getQuestion: vi.fn(),
	getMaterialNodeAssets: vi.fn(),
	generatePresignedUrl: vi.fn(),
}));

describe("useListenSpeakTask timing", () => {
	it.each([
		["Listen and Repeat response", 12, "/speak", 12000],
		["Interview response", 45, "/speak", 45000],
		["Listening phase", 12, "/listen", 0],
	])("%s uses %i seconds for the configured response", (_label, seconds, path, expected) => {
		const { result } = renderHook(() => useListenSpeakTask(seconds), {
			wrapper: ({ children }) => (
				<MemoryRouter initialEntries={[path]}>{children}</MemoryRouter>
			),
		});
		expect(result.current.time).toBe(expected);
	});
});
