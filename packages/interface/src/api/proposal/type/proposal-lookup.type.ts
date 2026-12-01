import { z } from "zod";
import { zId } from "@sparcs-students/interface/common/type/ids";

// Calendar dates are returned as strings so browser/server time zones cannot
// change which day's submission is selected.
export const zSubmissionDate = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/)
  .refine(
    value =>
      !Number.isNaN(Date.parse(value)) &&
      new Date(value).toISOString().slice(0, 10) === value,
    "Invalid calendar date",
  );
export const zProposalLookupQuery = z.object({
  organization: zId,
  semester: zId,
});
export const zProposalLookupOptions = z.object({
  semesters: z.array(
    z.object({
      id: zId,
      year: z.number(),
      isSpring: z.boolean(),
      name: z.string(),
    }),
  ),
  organizations: z.array(
    z.object({
      id: zId,
      name: z.string(),
      type: z.number(),
      semesterIds: z.array(zId),
    }),
  ),
});
export const zLookupProject = z.object({
  id: zId,
  code: zId,
  name: z.string(),
  method: z.string().nullable(),
  prepareStartTerm: zSubmissionDate.nullable(),
  prepareEndTerm: zSubmissionDate.nullable(),
  startTerm: zSubmissionDate.nullable(),
  endTerm: zSubmissionDate.nullable(),
  team: z.string().nullable(),
  manager: z.string().nullable(),
  purpose: z.string().nullable(),
  target: z.string().nullable(),
  detail: z.string().nullable(),
  note: z.string().nullable(),
  status: z.number().nullable(),
  review: z.string().nullable(),
  timelines: z.array(
    z.object({
      id: zId,
      startTerm: zSubmissionDate,
      endTerm: zSubmissionDate,
      detail: z.string(),
      note: z.string().nullable(),
    }),
  ),
});
export const zProposalLookupResult = z.object({
  organization: z.object({ id: zId, name: z.string() }),
  semester: z.object({
    id: zId,
    name: z.string(),
    year: z.number(),
    isSpring: z.boolean(),
  }),
  date: zSubmissionDate.nullable(),
  dates: z.array(zSubmissionDate),
  headPerson: z.string().nullable(),
  projects: z.array(zLookupProject),
  operation: z
    .object({
      id: zId,
      note: z.string().nullable(),
      diagramUrl: z.string().nullable(),
      members: z.array(
        z.object({
          id: z.string(),
          name: z.string(),
          groups: z.array(z.string()),
        }),
      ),
      groups: z.array(
        z.object({ name: z.string(), members: z.array(z.string()) }),
      ),
    })
    .nullable(),
});
export type ProposalLookupQuery = z.infer<typeof zProposalLookupQuery>;
export type ProposalLookupResult = z.infer<typeof zProposalLookupResult>;
export type ProposalLookupOptions = z.infer<typeof zProposalLookupOptions>;
export type LookupProject = z.infer<typeof zLookupProject>;
