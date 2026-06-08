import { type NextRequest, NextResponse } from "next/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// Lazy import everything so build doesn't try to instantiate Prisma
export async function GET(req: NextRequest) {
  return handleRequest(req);
}

export async function POST(req: NextRequest) {
  return handleRequest(req);
}

async function handleRequest(req: NextRequest) {
  const { fetchRequestHandler } = await import("@trpc/server/adapters/fetch");
  const { appRouter } = await import("@/server/root");
  const { createTRPCContext } = await import("@/server/trpc");

  const response = await fetchRequestHandler({
    endpoint: "/api/trpc",
    req,
    router: appRouter,
    createContext: () => createTRPCContext(req),
    onError:
      process.env.NODE_ENV === "development"
        ? ({ path, error }) => {
            console.error(`[tRPC] ${path ?? "<no-path>"}:`, error.message);
          }
        : undefined,
  });

  const newRes = new NextResponse(response.body, {
    status: response.status,
    headers: response.headers,
  });

  const setToken = req.headers.get("x-set-token");
  if (setToken) {
    newRes.cookies.set("haai_token", setToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 7 * 24 * 60 * 60,
      path: "/",
    });
  }

  if (req.headers.get("x-clear-token")) {
    newRes.cookies.delete("haai_token");
  }

  return newRes;
}
