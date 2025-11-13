import { pgTable } from "drizzle-orm/pg-core";
import { project } from "./project";

export const frame = pgTable("frames", (t) => ({
  id: t.uuid("id").primaryKey().defaultRandom(),
  projectId: t
    .uuid("project_id")
    .references(() => project.id, { onDelete: "cascade" })
    .notNull(),
  component: t.jsonb("component").notNull(),
  theme: t
    .jsonb("theme")
    .$type<Record<string, unknown>>()
    .notNull()
    .default({}),
  createdAt: t.timestamp("created_at").defaultNow().notNull(),
  updatedAt: t
    .timestamp("updated_at")
    .defaultNow()
    .$onUpdate(() => /* @__PURE__ */ new Date()),
}));
