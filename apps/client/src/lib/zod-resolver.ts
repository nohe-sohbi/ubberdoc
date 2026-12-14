// Zod 4 adapter for Mantine Form's zodResolver (which still expects zod 3's
// `error.errors[]` shape). Zod 4 exposes `error.issues[]`.
import type { z } from "zod";
import { zodResolver as mantineZodResolver } from "@mantine/form";

type CompatIssue = { path: (string | number)[]; message: string };

type CompatSchema<T extends Record<string, any>> = {
  safeParse: (values: T) =>
    | { success: true }
    | { success: false; error: { errors: CompatIssue[] } };
};

type CompatResult<T extends Record<string, any>> =
  | { success: true }
  | { success: false; error: { errors: CompatIssue[] } };

function compatSchema<T extends Record<string, any>>(
  schema: z.ZodType<T>,
): CompatSchema<T> {
  return {
    safeParse(values: T): CompatResult<T> {
      const result = schema.safeParse(values);
      if (result.success) return { success: true };
      return {
        success: false,
        error: {
          errors: result.error.issues.map((issue) => ({
            path: issue.path.map(String),
            message: issue.message,
          })),
        },
      };
    },
  };
}

export function zodResolver<T extends Record<string, any>>(schema: z.ZodType<T>) {
  return mantineZodResolver(compatSchema(schema));
}