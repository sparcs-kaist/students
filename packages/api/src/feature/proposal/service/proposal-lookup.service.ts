import { Injectable, NotFoundException } from "@nestjs/common";
import { ApiPrp116RequestQuery } from "@sparcs-students/interface/api/proposal/endpoint/apiPrp116";
import {
  ProposalLookupQuery,
  ProposalLookupResult,
} from "@sparcs-students/interface/api/proposal/type/proposal-lookup.type";
import { FilePublicService } from "@sparcs-students/api/feature/file/service/file.public.service";
import { ProposalLookupRepository } from "../repository/proposal-lookup.repository";

@Injectable()
export class ProposalLookupService {
  constructor(
    private readonly repository: ProposalLookupRepository,
    private readonly files: FilePublicService,
  ) {}

  async getOptions() {
    return this.repository.getOptions();
  }

  async getDates(query: ProposalLookupQuery) {
    const dates = await this.repository.getSubmissionDates(query);
    return { dates: [...new Set(dates)].sort().reverse() };
  }

  async getReport(query: ApiPrp116RequestQuery): Promise<ProposalLookupResult> {
    const context = await this.repository.getContext(query);
    if (!context.organization || !context.semester)
      throw new NotFoundException("단체 또는 학기를 찾을 수 없습니다.");
    const { dates } = await this.getDates(query);
    const date = query.date ?? dates[0] ?? null;
    if (date && !dates.includes(date))
      throw new NotFoundException("해당 날짜의 제출본이 없습니다.");
    const result: ProposalLookupResult = {
      organization: context.organization,
      semester: {
        ...context.semester,
        isSpring: context.semester.semesterEnum === 1,
      },
      date,
      dates,
      projects: [],
      operation: null,
      headPerson: null,
    };
    if (!date) return result;

    const [projects, operation, heads] = await Promise.all([
      this.repository.getProjects(query, date),
      this.repository.getOperation(query, date),
      this.repository.getHeadPerson(query.organization, date),
    ]);
    const [timelines, reviews] = await Promise.all([
      this.repository.getTimelines(projects.map(p => p.code)),
      this.repository.getReviews(projects.map(p => p.id)),
    ]);
    result.headPerson = heads.map(head => head.name).join(", ") || null;
    result.projects = projects.map(project => {
      const review = reviews.find(
        r => r.projectProposalRevisionId === project.id,
      );
      return {
        ...project,
        status: review?.documentReviewStatusEnumId ?? null,
        review: review?.detail ?? null,
        timelines: timelines
          .filter(t => t.code === project.code)
          .map(({ code: _code, ...timeline }) => timeline),
      };
    });
    if (operation) {
      const [roster, teams] = await Promise.all([
        this.repository.getRoster(query.organization, date),
        this.repository.getTeams(query.organization, date),
      ]);
      const members = new Map<
        number,
        { id: string; name: string; groups: string[] }
      >();
      const groups = new Map<string, Set<string>>();
      teams.forEach(team => groups.set(team.name, new Set()));
      roster.forEach(row => {
        const member = members.get(row.student) ?? {
          id: row.number?.toString() ?? "-",
          name: row.name,
          groups: [],
        };
        if (row.team && !member.groups.includes(row.team))
          member.groups.push(row.team);
        members.set(row.student, member);
        if (row.team) {
          const names = groups.get(row.team) ?? new Set<string>();
          names.add(row.name);
          groups.set(row.team, names);
        }
      });
      const file = await this.repository.getFile(operation.diagramId);
      const [diagram] = file ? await this.files.getFileInfoById([file]) : [];
      result.operation = {
        id: operation.id,
        note: operation.note,
        diagramUrl: diagram?.url ?? null,
        members: [...members.values()],
        groups: [...groups].map(([name, names]) => ({
          name,
          members: [...names],
        })),
      };
    }
    return result;
  }
}
