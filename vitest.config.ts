import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";
import path from "path";

export default defineConfig({
	plugins: [react()],
	test: {
		environment: "jsdom",
		globals: true,
		setupFiles: ["./src/tests/setup.ts"],
        coverage: {
            provider: "v8",
            include: ["src/**/*.{js,jsx,ts,tsx}"],
            exclude: [
                "src/generated/**",
                "src/tests/**",
                "**/*.test.*",
                "**/*.spec.*",
                "**/*.d.ts",
            ],
            reporter: ["text", "lcov"],
        },
	},
	resolve: {
		alias: {
			"@": path.resolve(__dirname, "./src"),
		},
	},
});
