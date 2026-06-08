import { z } from "zod";
import { TRPCError } from "@trpc/server";
import { router, publicProcedure, protectedProcedure } from "../trpc";
import { prisma } from "@/lib/db";
import { createSession } from "@/lib/auth";
import { sendOtp, verifyOtp } from "@/lib/otp";

export const authRouter = router({
  // ─── Send OTP ────────────────────────────────────────────────────────
  sendOtp: publicProcedure
    .input(z.object({ phone: z.string().length(10).regex(/^\d+$/) }))
    .mutation(async ({ input }) => {
      const result = await sendOtp(input.phone);
      return {
        success: true,
        message: "OTP sent",
        ...result, // includes devOtp only in dev mode
      };
    }),

  // ─── Verify OTP & create session ─────────────────────────────────────
  verifyOtp: publicProcedure
    .input(
      z.object({
        phone: z.string().length(10),
        otp: z.string().length(6),
        name: z.string().min(2).optional(),
      })
    )
    .mutation(async ({ input, ctx }) => {
      if (!verifyOtp(input.phone, input.otp)) {
        throw new TRPCError({ code: "BAD_REQUEST", message: "Invalid or expired OTP" });
      }

      // Upsert user
      const user = await prisma.user.upsert({
        where: { phone: input.phone },
        update: input.name ? { name: input.name } : {},
        create: {
          phone: input.phone,
          name: input.name ?? null,
        },
      });

      // Create profile if first login
      if (!await prisma.profile.findUnique({ where: { userId: user.id } })) {
        await prisma.profile.create({ data: { userId: user.id } });
      }

      const token = await createSession(user.id, user.phone);

      // Set HTTP-only cookie
      const response = { success: true, user: { id: user.id, phone: user.phone, name: user.name } };

      // Cookie is set in the API route handler (see app/api/trpc/[trpc]/route.ts)
      ctx.req.headers.set("x-set-token", token);

      return response;
    }),

  // ─── Get current user ─────────────────────────────────────────────────
  me: protectedProcedure.query(async ({ ctx }) => {
    const user = await prisma.user.findUnique({
      where: { id: ctx.user.id },
      include: {
        profile: {
          include: {
            experiences: { orderBy: { sortOrder: "asc" } },
            education: { orderBy: { sortOrder: "asc" } },
            skills: true,
            projects: { orderBy: { sortOrder: "asc" } },
            certifications: { orderBy: { sortOrder: "asc" } },
          },
        },
      },
    });

    if (!user) throw new TRPCError({ code: "NOT_FOUND" });
    return user;
  }),

  // ─── Logout ───────────────────────────────────────────────────────────
  logout: protectedProcedure.mutation(async ({ ctx }) => {
    const token = ctx.req.cookies.get("haai_token")?.value;
    if (token) {
      await prisma.session.deleteMany({ where: { token } });
    }
    ctx.req.headers.set("x-clear-token", "1");
    return { success: true };
  }),
});
