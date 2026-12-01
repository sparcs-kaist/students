import { NotFoundException } from "@nestjs/common";
import {
  zSubmissionDate,
  zProposalLookupResult,
} from "@sparcs-students/interface/api/proposal/type/proposal-lookup.type";
import { ProposalLookupService } from "./proposal-lookup.service";

jest.mock("../repository/proposal-lookup.repository", () => ({
  ProposalLookupRepository: jest.fn(),
}));
jest.mock(
  "@sparcs-students/api/feature/file/service/file.public.service",
  () => ({ FilePublicService: jest.fn() }),
);

describe("Project proposal lookup", () => {
  const scope = { organization: 2, semester: 3 };
  const project = {
    id: 10,
    code: 100,
    name: "간식 행사",
    method: null,
    purpose: null,
    target: null,
    detail: "내용",
    note: null,
    prepareStartTerm: null,
    prepareEndTerm: null,
    startTerm: "2026-09-10",
    endTerm: "2026-09-10",
    team: null,
    manager: null,
  };
  const repository = {
    getOptions: jest.fn(),
    getContext: jest.fn(),
    getSubmissionDates: jest.fn(),
    getProjects: jest.fn(),
    getOperation: jest.fn(),
    getHeadPerson: jest.fn(),
    getTimelines: jest.fn(),
    getReviews: jest.fn(),
    getRoster: jest.fn(),
    getTeams: jest.fn(),
    getFile: jest.fn(),
  };
  const files = { getFileInfoById: jest.fn() };
  let service: ProposalLookupService;
  beforeEach(() => {
    jest.resetAllMocks();
    service = Object.assign(Object.create(ProposalLookupService.prototype), {
      repository,
      files,
    });
    repository.getContext.mockResolvedValue({
      organization: { id: 2, name: "학생회" },
      semester: { id: 3, name: "2026 하반기", year: 2026, semesterEnum: 2 },
    });
    repository.getSubmissionDates.mockResolvedValue([
      "2026-09-01",
      "2026-09-15",
      "2026-09-01",
    ]);
    repository.getProjects.mockResolvedValue([project]);
    repository.getOperation.mockResolvedValue(null);
    repository.getHeadPerson.mockResolvedValue([]);
    repository.getTimelines.mockResolvedValue([]);
    repository.getReviews.mockResolvedValue([]);
    repository.getTeams.mockResolvedValue([]);
  });

  it("selects the latest submitted date and removes duplicate dates", async () => {
    const result = await service.getReport(scope);
    expect(result.date).toBe("2026-09-15");
    expect(result.dates).toEqual(["2026-09-15", "2026-09-01"]);
    expect(repository.getProjects).toHaveBeenCalledWith(scope, "2026-09-15");
    expect(repository.getOperation).toHaveBeenCalledWith(scope, "2026-09-15");
    expect(zProposalLookupResult.safeParse(result).success).toBe(true);
  });

  it("uses the chosen historical date for both parts without latest-date fallback", async () => {
    const query = { ...scope, date: "2026-09-01" };
    const result = await service.getReport(query);
    expect(result.date).toBe(query.date);
    expect(result.operation).toBeNull();
    expect(repository.getProjects).toHaveBeenCalledWith(query, query.date);
    expect(repository.getOperation).toHaveBeenCalledWith(query, query.date);
    expect(repository.getRoster).not.toHaveBeenCalled();
  });

  it("returns an empty state when there are no submitted revisions", async () => {
    repository.getSubmissionDates.mockResolvedValue([]);
    const result = await service.getReport(scope);
    expect(result.date).toBeNull();
    expect(result.projects).toEqual([]);
    expect(result.operation).toBeNull();
    expect(repository.getProjects).not.toHaveBeenCalled();
  });

  it("rejects a date that is not submitted for the requested scope", async () => {
    await expect(
      service.getReport({ ...scope, date: "2026-10-01" }),
    ).rejects.toBeInstanceOf(NotFoundException);
    expect(repository.getProjects).not.toHaveBeenCalled();
  });

  it("rejects a missing organization or semester", async () => {
    repository.getContext.mockResolvedValue({
      organization: undefined,
      semester: undefined,
    });
    await expect(service.getReport(scope)).rejects.toBeInstanceOf(
      NotFoundException,
    );
    expect(repository.getSubmissionDates).not.toHaveBeenCalled();
  });

  it("attaches only the matching code's timeline and revision's review", async () => {
    const timeline = {
      id: 20,
      code: 100,
      startTerm: "2026-09-02",
      endTerm: "2026-09-03",
      detail: "준비",
      note: null,
    };
    repository.getTimelines.mockResolvedValue([
      timeline,
      { ...timeline, id: 21, code: 200 },
    ]);
    repository.getReviews.mockResolvedValue([
      {
        projectProposalRevisionId: 99,
        documentReviewStatusEnumId: 2,
        detail: "다른 사업",
      },
      {
        projectProposalRevisionId: 10,
        documentReviewStatusEnumId: 1,
        detail: "승인",
      },
    ]);
    const result = await service.getReport(scope);
    expect(result.projects[0].timelines.map(t => t.id)).toEqual([20]);
    expect(result.projects[0].status).toBe(1);
    expect(result.projects[0].review).toBe("승인");
  });

  it("uses the selected day's roster and gracefully handles a missing diagram", async () => {
    repository.getOperation.mockResolvedValue({
      id: 40,
      note: "운영 비고",
      diagramId: 50,
    });
    repository.getRoster.mockResolvedValue([
      { student: 1, number: 20260001, name: "학생", team: "국서 A" },
      { student: 1, number: 20260001, name: "학생", team: "국서 B" },
      { student: 1, number: 20260001, name: "학생", team: "국서 A" },
    ]);
    repository.getFile.mockResolvedValue(null);
    repository.getTeams.mockResolvedValue([
      { name: "국서 A" },
      { name: "국서 B" },
      { name: "빈 국서" },
    ]);
    const result = await service.getReport(scope);
    expect(repository.getRoster).toHaveBeenCalledWith(2, "2026-09-15");
    expect(result.operation.members).toEqual([
      { id: "20260001", name: "학생", groups: ["국서 A", "국서 B"] },
    ]);
    expect(result.operation.diagramUrl).toBeNull();
    expect(result.operation.groups).toContainEqual({
      name: "빈 국서",
      members: [],
    });
    expect(files.getFileInfoById).not.toHaveBeenCalled();
  });

  it("rejects impossible dates and accepts a leap day", () => {
    expect(zSubmissionDate.safeParse("2026-02-30").success).toBe(false);
    expect(zSubmissionDate.safeParse("2026-02-29").success).toBe(false);
    expect(zSubmissionDate.safeParse("2024-02-29").success).toBe(true);
  });
});
