import { z } from "zod";
import { router, publicProcedure } from "../trpc";
import { projects } from "@/db/schema";
import { eq } from "drizzle-orm";

export const projectRouter = router({});
