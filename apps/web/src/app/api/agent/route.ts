import type { NextRequest } from "next/server";

export const runtime = "edge";

// Same-origin proxy for the LangChain agent endpoint on the Hono worker.
// The browser can't rely on NEXT_PUBLIC_SERVER_URL being inlined at build
// time, so it calls this route and the server URL is resolved at runtime
// (wrangler.toml vars), matching the /trpc and /api/auth proxies.
export async function POST(request: NextRequest) {
	const targetBaseUrl =
		process.env.NODE_ENV === "development"
			? `http://localhost:${process.env.SERVER_PORT ?? 3000}`
			: process.env.NEXT_PUBLIC_SERVER_URL ||
				"https://duty-roster-server.duty-roster.workers.dev";
	const targetUrl = new URL("/api/agent", targetBaseUrl);

	const headers = new Headers(request.headers);
	headers.delete("host");

	const response = await fetch(targetUrl.toString(), {
		method: "POST",
		headers,
		body: await request.blob(),
		redirect: "manual",
	});

	return new Response(response.body, {
		status: response.status,
		headers: response.headers,
	});
}
