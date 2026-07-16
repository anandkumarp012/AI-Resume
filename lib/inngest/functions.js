// lib/inngest/functions.js
import { inngest } from "./client";

// Simple example function registered with Inngest.
// The app's API route expects a named export `processTask`.
export const processTask = inngest.createFunction(
	{ name: "processTask" },
	async ({ event }) => {
		// Implement your task processing logic here.
		// Keep this minimal to avoid build/runtime issues.
		console.log("processTask invoked with event:", event);
		return { status: "ok" };
	}
);

