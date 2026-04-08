import { pgTable, text, integer, pgEnum, timestamp } from "drizzle-orm/pg-core";
import { customers } from "./customers.ts";

export const OrderStatus = pgEnum("order_status", [
  "pending",
  "paid",
  "cancelled",
]);

export const orders = pgTable("orders", {
  id: text().primaryKey(),
  customerId: text()
    .notNull()
    .references(() => customers.id, { onDelete: "cascade" }),
  amount: integer().notNull(),
  status: OrderStatus().notNull().default("pending"),
  createdAt: timestamp().notNull().defaultNow(),
});
