import { pgTable } from "drizzle-orm/pg-core";
import { user } from "./user";

export const project = pgTable("projects", (t) => ({
  id: t.uuid("id").primaryKey().defaultRandom(),
  name: t.text("name").notNull(),
  userId: t
    .uuid("user_id")
    .references(() => user.id, { onDelete: "cascade" })
    .notNull(),
  createdAt: t.timestamp("created_at").defaultNow().notNull(),
  updatedAt: t
    .timestamp("updated_at")
    .defaultNow()
    .$onUpdate(() => /* @__PURE__ */ new Date()),
}));
