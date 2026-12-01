import { INestApplication } from "@nestjs/common";
import { Test } from "@nestjs/testing";
import request from "supertest";
import { generateOpenAPI } from "@sparcs-students/interface/open-api";
import { ZodErrorFilter } from "@sparcs-students/api/common/util/exception.filter";
import { ProposalController } from "./proposal.controller";
import { ProposalService } from "../service/proposal.service";
import { ProposalLookupService } from "../service/proposal-lookup.service";

jest.mock("../service/proposal.service", () => ({
  ProposalService: jest.fn(),
}));
jest.mock("../service/proposal-lookup.service", () => ({
  ProposalLookupService: jest.fn(),
}));
jest.mock("@sparcs-students/api/common/util/logger", () => ({
  __esModule: true,
  default: { error: jest.fn() },
}));

describe("Project proposal lookup HTTP", () => {
  let app: INestApplication;
  const lookup = {
    getOptions: jest.fn(),
    getDates: jest.fn(),
    getReport: jest.fn(),
  };
  beforeAll(async () => {
    const module = await Test.createTestingModule({
      controllers: [ProposalController],
      providers: [
        { provide: ProposalService, useValue: {} },
        { provide: ProposalLookupService, useValue: lookup },
      ],
    }).compile();
    app = module.createNestApplication();
    app.useGlobalFilters(new ZodErrorFilter());
    await app.init();
  });
  beforeEach(() => jest.resetAllMocks());
  afterAll(async () => {
    await app?.close();
  });

  it("serves real lookup option data on the declared route", async () => {
    lookup.getOptions.mockResolvedValue({ semesters: [], organizations: [] });
    await request(app.getHttpServer())
      .get("/student/proposals/project-proposals/lookup/options")
      .expect(200)
      .expect({ semesters: [], organizations: [] });
  });
  it("documents the lookup routes and required query conditions", () => {
    const { paths } = generateOpenAPI();
    expect(
      paths["/student/proposals/project-proposals/lookup/options"].get,
    ).toBeDefined();
    expect(
      paths["/student/proposals/project-proposals/lookup/dates"].get,
    ).toBeDefined();
    expect(
      paths["/student/proposals/project-proposals/lookup"].get.parameters,
    ).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          name: "organization",
          in: "query",
          required: true,
        }),
        expect.objectContaining({
          name: "semester",
          in: "query",
          required: true,
        }),
      ]),
    );
  });
  it("coerces query IDs and preserves the selected date", async () => {
    lookup.getReport.mockResolvedValue({ date: "2026-09-01" });
    await request(app.getHttpServer())
      .get("/student/proposals/project-proposals/lookup")
      .query({ organization: "2", semester: "3", date: "2026-09-01" })
      .expect(200);
    expect(lookup.getReport).toHaveBeenCalledWith({
      organization: 2,
      semester: 3,
      date: "2026-09-01",
    });
  });
  it("rejects missing IDs before invoking the service", async () => {
    await request(app.getHttpServer())
      .get("/student/proposals/project-proposals/lookup")
      .query({ organization: "2" })
      .expect(400);
    expect(lookup.getReport).not.toHaveBeenCalled();
  });
  it("rejects invalid calendar dates before invoking the service", async () => {
    await request(app.getHttpServer())
      .get("/student/proposals/project-proposals/lookup")
      .query({ organization: "2", semester: "3", date: "2026-02-30" })
      .expect(400);
    expect(lookup.getReport).not.toHaveBeenCalled();
  });
  it("serves the submitted-date list through a validated query", async () => {
    lookup.getDates.mockResolvedValue({ dates: ["2026-09-01"] });
    await request(app.getHttpServer())
      .get("/student/proposals/project-proposals/lookup/dates")
      .query({ organization: "2", semester: "3" })
      .expect(200)
      .expect({ dates: ["2026-09-01"] });
    expect(lookup.getDates).toHaveBeenCalledWith({
      organization: 2,
      semester: 3,
    });
  });
});
