import { initTRPC, TRPCError } from "@trpc/server";
import { type NextRequest } from "next/server";
import superjson from "superjson";
import { ZodError } from "zod";
import { getUserFromToken } from "@/lib/auth";
import type { User } from "@/types";

// ─── Context ──────────────────────────────────────────────────────────────
export async function createTRPCContext(req: NextRequest) {
  const token = req.cookies.get("haai_token")?.value;
  let user: User | null = null;

  if (token) {
    const dbUser = await getUserFromToken(token);
    if (dbUser) {
      user = {
        id: dbUser.id,
        phone: dbUser.phone,
        email: dbUser.email,
        name: dbUser.name,
        profile: dbUser.profile as User["profile"],
      };
    }
  }

  return { user, req };
}

export type TRPCContext = Awaited<ReturnType<typeof createTRPCContext>>;

// ─── tRPC init ────────────────────────────────────────────────────────────
const t = initTRPC.context<TRPCContext>().create({
  transformer: superjson,
  errorFormatter({ shape, error }) {
    return {
      ...shape,
      data: {
        ...shape.data,
        zodError:
          error.cause instanceof ZodError ? error.cause.flatten() : null,
      },
    };
  },
});

// ─── Auth middleware ───────────────────────────────────────────────────────
const enforceAuth = t.middleware(({ ctx, next }) => {
  if (!ctx.user) {
    throw new TRPCError({ code: "UNAUTHORIZED", message: "Not authenticated" });
  }
  return next({ ctx: { ...ctx, user: ctx.user } });
});

// ─── Exported builders ────────────────────────────────────────────────────
export const router = t.router;
export const publicProcedure = t.procedure;
export const protectedProcedure = t.procedure.use(enforceAuth);
