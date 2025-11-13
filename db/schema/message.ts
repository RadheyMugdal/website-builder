import { pgEnum, pgTable } from "drizzle-orm/pg-core";
import { frame } from "./frame";

export const messageRole = pgEnum("message_role", ["user", "assistant"]);

export const message = pgTable("messages", (t) => ({
  id: t.uuid("id").primaryKey().defaultRandom(),
  frameId: t
    .uuid("frame_id")
    .references(() => frame.id, { onDelete: "cascade" })
    .notNull(),
  role: messageRole("role").notNull(),
  content: t.text("content").notNull(),
  createdAt: t.timestamp("created_at").defaultNow().notNull(),
  updatedAt: t
    .timestamp("updated_at")
    .defaultNow()
    .$onUpdate(() => /* @__PURE__ */ new Date()),
}));
