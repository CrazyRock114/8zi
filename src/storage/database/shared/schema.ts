import { sql } from "drizzle-orm";
import { pgTable, varchar, timestamp, boolean, integer, jsonb, index, text, serial } from "drizzle-orm/pg-core";

// 用户资料表 - 关联 auth.users
export const userProfiles = pgTable(
  "user_profiles",
  {
    id: varchar("id", { length: 36 }).primaryKey(), // 关联 auth.users.id
    email: varchar("email", { length: 255 }).notNull().unique(),
    name: varchar("name", { length: 64 }),
    avatarUrl: varchar("avatar_url", { length: 500 }),
    memberLevel: varchar("member_level", { length: 20 }).default("free").notNull(), // free, silver, gold, svip
    memberExpireAt: timestamp("member_expire_at", { withTimezone: true, mode: 'string' }),
    points: integer("points").default(0).notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true, mode: 'string' }),
  },
  (table) => [
    index("user_profiles_email_idx").on(table.email),
    index("user_profiles_member_level_idx").on(table.memberLevel),
  ]
);

// 命盘表 - 用户存储的八字命盘
export const userCharts = pgTable(
  "user_charts",
  {
    id: serial("id").primaryKey(),
    userId: varchar("user_id", { length: 36 }).notNull().references(() => userProfiles.id, { onDelete: "cascade" }),
    name: varchar("name", { length: 64 }).notNull(),
    birthDate: varchar("birth_date", { length: 20 }).notNull(),
    birthHour: integer("birth_hour").notNull(),
    gender: varchar("gender", { length: 10 }).notNull(),
    // 四柱八字
    yearPillar: varchar("year_pillar", { length: 20 }).notNull(),
    monthPillar: varchar("month_pillar", { length: 20 }).notNull(),
    dayPillar: varchar("day_pillar", { length: 20 }).notNull(),
    hourPillar: varchar("hour_pillar", { length: 20 }).notNull(),
    yearStem: varchar("year_stem", { length: 10 }).notNull(),
    yearBranch: varchar("year_branch", { length: 10 }).notNull(),
    monthStem: varchar("month_stem", { length: 10 }).notNull(),
    monthBranch: varchar("month_branch", { length: 10 }).notNull(),
    dayStem: varchar("day_stem", { length: 10 }).notNull(),
    dayBranch: varchar("day_branch", { length: 10 }).notNull(),
    hourStem: varchar("hour_stem", { length: 10 }).notNull(),
    hourBranch: varchar("hour_branch", { length: 10 }).notNull(),
    // 五行分析
    fiveElements: jsonb("five_elements").$type<Record<string, number>>(),
    tenGods: jsonb("ten_gods").$type<{ year: string[], month: string[], day: string[], hour: string[] }>(),
    dayMasterStrength: varchar("day_master_strength", { length: 20 }),
    // 纳音和命宫
    nayin: varchar("nayin", { length: 50 }),
    mingGong: varchar("ming_gong", { length: 20 }),
    shenshas: jsonb("shenshas").$type<string[]>(),
    // 基础分析
    personality: text("personality"),
    strengths: jsonb("strengths").$type<string[]>(),
    weaknesses: jsonb("weaknesses").$type<string[]>(),
    suitableCareers: jsonb("suitable_careers").$type<string[]>(),
    advice: text("advice"),
    // 元数据
    isDefault: boolean("is_default").default(false).notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true, mode: 'string' }),
  },
  (table) => [
    index("user_charts_user_id_idx").on(table.userId),
    index("user_charts_created_at_idx").on(table.createdAt),
  ]
);

// 咨询记录表 - AI对话记录
export const consultRecords = pgTable(
  "consult_records",
  {
    id: serial("id").primaryKey(),
    userId: varchar("user_id", { length: 36 }).notNull().references(() => userProfiles.id, { onDelete: "cascade" }),
    chartId: integer("chart_id").references(() => userCharts.id, { onDelete: "set null" }),
    masterId: varchar("master_id", { length: 50 }).notNull(),
    masterName: varchar("master_name", { length: 50 }).notNull(),
    userMessage: text("user_message").notNull(),
    assistantMessage: text("assistant_message"),
    messageCount: integer("message_count").default(1).notNull(),
    tokens: integer("tokens").default(0),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [
    index("consult_records_user_id_idx").on(table.userId),
    index("consult_records_chart_id_idx").on(table.chartId),
    index("consult_records_created_at_idx").on(table.createdAt),
  ]
);

// 类型导出
export type UserProfile = typeof userProfiles.$inferSelect;
export type InsertUserProfile = typeof userProfiles.$inferInsert;
export type UserChart = typeof userCharts.$inferSelect;
export type InsertUserChart = typeof userCharts.$inferInsert;
export type ConsultRecord = typeof consultRecords.$inferSelect;
export type InsertConsultRecord = typeof consultRecords.$inferInsert;
