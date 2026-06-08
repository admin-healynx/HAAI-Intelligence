import { z } from "zod";
import { TRPCError } from "@trpc/server";
import { router, protectedProcedure } from "../trpc";
import { prisma } from "@/lib/db";
import { enhanceBullets, enhanceSummary, scoreAts } from "@/lib/ai";

export const profileRouter = router({
  // ─── Get full profile ─────────────────────────────────────────────────
  get: protectedProcedure.query(async ({ ctx }) => {
    const profile = await prisma.profile.findUnique({
      where: { userId: ctx.user.id },
      include: {
        user: { select: { id: true, name: true, email: true, phone: true } },
        experiences: { orderBy: { sortOrder: "asc" } },
        education: { orderBy: { sortOrder: "asc" } },
        skills: { orderBy: [{ category: "asc" }, { name: "asc" }] },
        projects: { orderBy: { sortOrder: "asc" } },
        certifications: { orderBy: { sortOrder: "asc" } },
      },
    });

    if (!profile) throw new TRPCError({ code: "NOT_FOUND", message: "Profile not found" });
    return profile;
  }),

  // ─── Update basic info ────────────────────────────────────────────────
  updateBasicInfo: protectedProcedure
    .input(z.object({
      name: z.string().min(2).optional(),
      email: z.string().email().optional().nullable(),
      role: z.string().optional(),
      location: z.string().optional(),
      linkedin: z.string().optional(),
      summary: z.string().optional(),
    }))
    .mutation(async ({ ctx, input }) => {
      const { name, email, ...profileFields } = input;

      // Update user name/email if provided
      if (name || email !== undefined) {
        await prisma.user.update({
          where: { id: ctx.user.id },
          data: { ...(name && { name }), ...(email !== undefined && { email }) },
        });
      }

      // Update profile
      const profile = await prisma.profile.update({
        where: { userId: ctx.user.id },
        data: profileFields,
      });

      return profile;
    }),

  // ─── Experience CRUD ──────────────────────────────────────────────────
  addExperience: protectedProcedure
    .input(z.object({
      role: z.string().min(1),
      company: z.string().min(1),
      location: z.string().optional(),
      period: z.string().min(1),
      bullets: z.array(z.string()),
    }))
    .mutation(async ({ ctx, input }) => {
      const profile = await prisma.profile.findUniqueOrThrow({ where: { userId: ctx.user.id } });
      const count = await prisma.experience.count({ where: { profileId: profile.id } });

      return prisma.experience.create({
        data: { ...input, profileId: profile.id, sortOrder: count },
      });
    }),

  updateExperience: protectedProcedure
    .input(z.object({
      id: z.string(),
      role: z.string().min(1).optional(),
      company: z.string().min(1).optional(),
      location: z.string().optional(),
      period: z.string().optional(),
      bullets: z.array(z.string()).optional(),
    }))
    .mutation(async ({ ctx, input }) => {
      const { id, ...data } = input;
      // Verify ownership
      const exp = await prisma.experience.findFirst({
        where: { id, profile: { userId: ctx.user.id } },
      });
      if (!exp) throw new TRPCError({ code: "FORBIDDEN" });
      return prisma.experience.update({ where: { id }, data });
    }),

  deleteExperience: protectedProcedure
    .input(z.object({ id: z.string() }))
    .mutation(async ({ ctx, input }) => {
      const exp = await prisma.experience.findFirst({
        where: { id: input.id, profile: { userId: ctx.user.id } },
      });
      if (!exp) throw new TRPCError({ code: "FORBIDDEN" });
      return prisma.experience.delete({ where: { id: input.id } });
    }),

  // ─── Skills CRUD ──────────────────────────────────────────────────────
  updateSkills: protectedProcedure
    .input(z.object({
      skills: z.record(z.string(), z.array(z.string())),
    }))
    .mutation(async ({ ctx, input }) => {
      const profile = await prisma.profile.findUniqueOrThrow({ where: { userId: ctx.user.id } });

      // Delete all existing and recreate
      await prisma.skill.deleteMany({ where: { profileId: profile.id } });

      const skillData = Object.entries(input.skills).flatMap(([category, names]) =>
        names.map(name => ({ profileId: profile.id, category, name }))
      );

      await prisma.skill.createMany({ data: skillData, skipDuplicates: true });

      return prisma.skill.findMany({
        where: { profileId: profile.id },
        orderBy: [{ category: "asc" }, { name: "asc" }],
      });
    }),

  // ─── Education CRUD ───────────────────────────────────────────────────
  updateEducation: protectedProcedure
    .input(z.array(z.object({
      id: z.string().optional(),
      degree: z.string(),
      institute: z.string(),
      period: z.string(),
      score: z.string().optional().nullable(),
    })))
    .mutation(async ({ ctx, input }) => {
      const profile = await prisma.profile.findUniqueOrThrow({ where: { userId: ctx.user.id } });

      await prisma.education.deleteMany({ where: { profileId: profile.id } });

      return prisma.education.createMany({
        data: input.map((e, i) => ({
          profileId: profile.id,
          degree: e.degree,
          institute: e.institute,
          period: e.period,
          score: e.score ?? null,
          sortOrder: i,
        })),
      });
    }),

  // ─── Projects CRUD ────────────────────────────────────────────────────
  updateProjects: protectedProcedure
    .input(z.array(z.object({
      name: z.string(),
      desc: z.string().optional(),
      impact: z.string().optional(),
    })))
    .mutation(async ({ ctx, input }) => {
      const profile = await prisma.profile.findUniqueOrThrow({ where: { userId: ctx.user.id } });

      await prisma.project.deleteMany({ where: { profileId: profile.id } });

      return prisma.project.createMany({
        data: input.map((p, i) => ({
          profileId: profile.id,
          name: p.name,
          desc: p.desc ?? null,
          impact: p.impact ?? null,
          sortOrder: i,
        })),
      });
    }),

  // ─── Certifications ───────────────────────────────────────────────────
  updateCertifications: protectedProcedure
    .input(z.array(z.string()))
    .mutation(async ({ ctx, input }) => {
      const profile = await prisma.profile.findUniqueOrThrow({ where: { userId: ctx.user.id } });

      await prisma.certification.deleteMany({ where: { profileId: profile.id } });

      return prisma.certification.createMany({
        data: input.map((name, i) => ({ profileId: profile.id, name, sortOrder: i })),
      });
    }),

  // ─── AI: Enhance bullets ──────────────────────────────────────────────
  enhanceBullets: protectedProcedure
    .input(z.object({
      experienceId: z.string(),
      bullets: z.array(z.string()),
      role: z.string(),
      company: z.string(),
    }))
    .mutation(async ({ ctx, input }) => {
      // Verify ownership
      const exp = await prisma.experience.findFirst({
        where: { id: input.experienceId, profile: { userId: ctx.user.id } },
      });
      if (!exp) throw new TRPCError({ code: "FORBIDDEN" });

      const enhanced = await enhanceBullets(input.bullets, input.role, input.company);

      // Save enhanced bullets
      await prisma.experience.update({
        where: { id: input.experienceId },
        data: { bullets: enhanced },
      });

      return { bullets: enhanced };
    }),

  // ─── AI: Enhance summary ──────────────────────────────────────────────
  enhanceSummary: protectedProcedure
    .input(z.object({
      summary: z.string(),
      role: z.string(),
      yearsExp: z.number().default(3),
    }))
    .mutation(async ({ ctx, input }) => {
      const enhanced = await enhanceSummary(input.summary, input.role, input.yearsExp);

      await prisma.profile.update({
        where: { userId: ctx.user.id },
        data: { summary: enhanced },
      });

      return { summary: enhanced };
    }),

  // ─── AI: ATS Score ────────────────────────────────────────────────────
  getAtsScore: protectedProcedure.mutation(async ({ ctx }) => {
    const profile = await prisma.profile.findUniqueOrThrow({
      where: { userId: ctx.user.id },
      include: { experiences: true, skills: true },
    });

    const cvText = [
      profile.summary,
      profile.experiences.map(e => [e.role, e.company, ...e.bullets].join(" ")).join(" "),
      profile.skills.map(s => s.name).join(" "),
    ].filter(Boolean).join("\n");

    const result = await scoreAts(cvText);

    // Save score to profile
    await prisma.profile.update({
      where: { userId: ctx.user.id },
      data: { score: result.score },
    });

    return result;
  }),
});
