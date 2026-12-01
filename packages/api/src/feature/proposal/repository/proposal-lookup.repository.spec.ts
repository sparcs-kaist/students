import { drizzle } from "drizzle-orm/mysql2";
import { ProposalLookupRepository } from "./proposal-lookup.repository";

jest.mock("@sparcs-students/api/drizzle/drizzle.provider", () => ({
  DrizzleAsyncProvider: "drizzleProvider",
}));

describe("Proposal lookup SQL scope", () => {
  const client = { query: jest.fn() };
  const repository = new ProposalLookupRepository(drizzle(client as never));
  beforeEach(() => {
    jest.resetAllMocks();
    client.query.mockResolvedValue([[], []]);
  });

  it("limits both date sources to the requested organization, semester and submitted nondeleted rows", async () => {
    await repository.getSubmissionDates({ organization: 7, semester: 9 });
    expect(client.query).toHaveBeenCalledTimes(2);
    client.query.mock.calls.forEach(([query, params]) => {
      expect(query.sql).toContain("`organization_id` = ?");
      expect(query.sql).toContain("`semester_id` = ?");
      expect(query.sql).toContain("`submitted_at` is not null");
      expect(query.sql.match(/`deleted_at` is null/g)).toHaveLength(2);
      expect(params).toEqual([7, 9]);
    });
  });

  it("keeps the semester filter when querying a selected date", async () => {
    await repository.getProjects(
      { organization: 7, semester: 9 },
      "2026-09-01",
    );
    const [query, params] = client.query.mock.calls[0];
    expect(query.sql).toContain("`organization_id` = ?");
    expect(query.sql).toContain("`semester_id` = ?");
    expect(query.sql).toContain(
      "date_format(`project_proposal_revision`.`submitted_at`, '%Y-%m-%d') = ?",
    );
    expect(params).toEqual([7, 9, "2026-09-01"]);
  });

  it("does not issue an unbounded timeline query for an empty list", async () => {
    expect(await repository.getTimelines([])).toEqual([]);
    expect(client.query).not.toHaveBeenCalled();
  });
});
