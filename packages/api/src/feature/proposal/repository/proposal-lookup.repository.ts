import { Inject, Injectable } from "@nestjs/common";
import {
  and,
  asc,
  desc,
  eq,
  inArray,
  isNotNull,
  isNull,
  or,
  sql,
  AnyColumn,
} from "drizzle-orm";
import { MySql2Database } from "drizzle-orm/mysql2";
import { DrizzleAsyncProvider } from "@sparcs-students/api/drizzle/drizzle.provider";
import { makeObjectPropsFromDBTimezone } from "@sparcs-students/api/common/util/time-util";
import {
  Organization,
  OrganizationMember,
  OrganizationPresident,
  Team,
  TeamMember,
} from "@sparcs-students/api/drizzle/schema/organization.schema";
import { Semester } from "@sparcs-students/api/drizzle/schema/semester.schema";
import { Student, User } from "@sparcs-students/api/drizzle/schema/user.schema";
import { File } from "@sparcs-students/api/drizzle/schema/file.schema";
import {
  OperationProposal,
  OperationProposalRevision,
  ProjectProposal,
  ProjectProposalDocumentReview,
  ProjectProposalRevision,
  ProjectProposalTimeline,
} from "@sparcs-students/api/drizzle/schema/project-proposal.schema";
import { ProposalLookupQuery } from "@sparcs-students/interface/api/proposal/type/proposal-lookup.type";

// Stored DB calendar dates are KST. Returning YYYY-MM-DD avoids a second
// timezone conversion by the API/browser's common Axios transforms.
const day = (column: AnyColumn) =>
  sql<string>`date_format(${column}, '%Y-%m-%d')`;
const activeOn = (start: AnyColumn, end: AnyColumn, date: string) =>
  and(
    sql`${day(start)} <= ${date}`,
    or(isNull(end), sql`${day(end)} >= ${date}`),
  );

@Injectable()
export class ProposalLookupRepository {
  constructor(
    @Inject(DrizzleAsyncProvider) private readonly db: MySql2Database,
  ) {}

  async getOptions() {
    const [semesters, organizations] = await Promise.all([
      this.db
        .select({
          id: Semester.id,
          name: Semester.name,
          year: Semester.year,
          semesterEnum: Semester.semesterEnum,
          startTerm: day(Semester.startTerm),
          endTerm: day(Semester.endTerm),
        })
        .from(Semester)
        .where(isNull(Semester.deletedAt))
        .orderBy(desc(Semester.year), asc(Semester.semesterEnum)),
      this.db
        .select({
          id: Organization.id,
          name: Organization.name,
          type: Organization.organizationTypeEnum,
          start: day(Organization.startTerm),
          end: day(Organization.endTerm),
        })
        .from(Organization)
        .where(isNull(Organization.deletedAt))
        .orderBy(asc(Organization.name)),
    ]);
    return {
      semesters: semesters.map(s => ({
        id: s.id,
        name: s.name,
        year: s.year,
        isSpring: s.semesterEnum === 1,
      })),
      organizations: organizations.map(o => ({
        id: o.id,
        name: o.name,
        type: o.type,
        semesterIds: semesters
          .filter(
            s =>
              o.start <= s.endTerm && (o.end === null || o.end >= s.startTerm),
          )
          .map(s => s.id),
      })),
    };
  }

  async getContext(query: ProposalLookupQuery) {
    const [organizations, semesters] = await Promise.all([
      this.db
        .select({ id: Organization.id, name: Organization.name })
        .from(Organization)
        .where(
          and(
            eq(Organization.id, query.organization),
            isNull(Organization.deletedAt),
          ),
        ),
      this.db
        .select({
          id: Semester.id,
          name: Semester.name,
          year: Semester.year,
          semesterEnum: Semester.semesterEnum,
        })
        .from(Semester)
        .where(
          and(eq(Semester.id, query.semester), isNull(Semester.deletedAt)),
        ),
    ]);
    return { organization: organizations[0], semester: semesters[0] };
  }

  async getSubmissionDates(query: ProposalLookupQuery) {
    const [projects, operations] = await Promise.all([
      this.db
        .select({ date: day(ProjectProposalRevision.submittedAt) })
        .from(ProjectProposalRevision)
        .innerJoin(
          ProjectProposal,
          eq(ProjectProposal.id, ProjectProposalRevision.projectProposalId),
        )
        .where(
          and(
            eq(ProjectProposal.organizationId, query.organization),
            eq(ProjectProposal.semesterId, query.semester),
            isNull(ProjectProposal.deletedAt),
            isNull(ProjectProposalRevision.deletedAt),
            isNotNull(ProjectProposalRevision.submittedAt),
          ),
        ),
      this.db
        .select({ date: day(OperationProposalRevision.submittedAt) })
        .from(OperationProposalRevision)
        .innerJoin(
          OperationProposal,
          eq(
            OperationProposal.id,
            OperationProposalRevision.operationProposalId,
          ),
        )
        .where(
          and(
            eq(OperationProposal.organizationId, query.organization),
            eq(OperationProposal.semesterId, query.semester),
            isNull(OperationProposal.deletedAt),
            isNull(OperationProposalRevision.deletedAt),
            isNotNull(OperationProposalRevision.submittedAt),
          ),
        ),
    ]);
    return [...projects, ...operations].map(row => row.date);
  }

  async getProjects(query: ProposalLookupQuery, date: string) {
    return this.db
      .select({
        id: ProjectProposalRevision.id,
        code: ProjectProposalRevision.code,
        name: ProjectProposalRevision.name,
        method: ProjectProposalRevision.method,
        purpose: ProjectProposalRevision.purpose,
        target: ProjectProposalRevision.target,
        detail: ProjectProposalRevision.detail,
        note: ProjectProposalRevision.note,
        prepareStartTerm: day(ProjectProposalRevision.prepareStartTerm),
        prepareEndTerm: day(ProjectProposalRevision.prepareEndTerm),
        startTerm: day(ProjectProposalRevision.startTerm),
        endTerm: day(ProjectProposalRevision.endTerm),
        team: Team.name,
        manager: User.name,
      })
      .from(ProjectProposalRevision)
      .innerJoin(
        ProjectProposal,
        eq(ProjectProposal.id, ProjectProposalRevision.projectProposalId),
      )
      .leftJoin(
        Team,
        and(
          eq(Team.id, ProjectProposalRevision.teamId),
          isNull(Team.deletedAt),
        ),
      )
      .leftJoin(
        Student,
        and(
          eq(Student.id, ProjectProposalRevision.managerId),
          isNull(Student.deletedAt),
        ),
      )
      .leftJoin(User, and(eq(User.id, Student.userId), isNull(User.deletedAt)))
      .where(
        and(
          eq(ProjectProposal.organizationId, query.organization),
          eq(ProjectProposal.semesterId, query.semester),
          isNull(ProjectProposal.deletedAt),
          isNull(ProjectProposalRevision.deletedAt),
          eq(day(ProjectProposalRevision.submittedAt), date),
        ),
      )
      .orderBy(asc(ProjectProposalRevision.id));
  }

  async getTimelines(codes: number[]) {
    if (!codes.length) return [];
    return this.db
      .select({
        id: ProjectProposalTimeline.id,
        code: ProjectProposalTimeline.projectProposalRevision,
        startTerm: day(ProjectProposalTimeline.startTerm),
        endTerm: day(ProjectProposalTimeline.endTerm),
        detail: ProjectProposalTimeline.detail,
        note: ProjectProposalTimeline.note,
      })
      .from(ProjectProposalTimeline)
      .where(
        and(
          inArray(ProjectProposalTimeline.projectProposalRevision, codes),
          isNull(ProjectProposalTimeline.deletedAt),
        ),
      )
      .orderBy(
        asc(ProjectProposalTimeline.startTerm),
        asc(ProjectProposalTimeline.id),
      );
  }

  async getReviews(ids: number[]) {
    if (!ids.length) return [];
    return this.db
      .select()
      .from(ProjectProposalDocumentReview)
      .where(
        and(
          inArray(ProjectProposalDocumentReview.projectProposalRevisionId, ids),
          isNull(ProjectProposalDocumentReview.deletedAt),
        ),
      )
      .orderBy(desc(ProjectProposalDocumentReview.id));
  }

  async getOperation(query: ProposalLookupQuery, date: string) {
    const rows = await this.db
      .select({
        id: OperationProposalRevision.id,
        note: OperationProposalRevision.note,
        diagramId: OperationProposalRevision.organizationDiagramId,
      })
      .from(OperationProposalRevision)
      .innerJoin(
        OperationProposal,
        eq(OperationProposal.id, OperationProposalRevision.operationProposalId),
      )
      .where(
        and(
          eq(OperationProposal.organizationId, query.organization),
          eq(OperationProposal.semesterId, query.semester),
          isNull(OperationProposal.deletedAt),
          isNull(OperationProposalRevision.deletedAt),
          eq(day(OperationProposalRevision.submittedAt), date),
        ),
      )
      .orderBy(desc(OperationProposalRevision.id))
      .limit(1);
    return rows[0] ?? null;
  }

  async getFile(id: number) {
    const rows = await this.db
      .select()
      .from(File)
      .where(and(eq(File.id, id), isNull(File.deletedAt)));
    return rows[0] ? makeObjectPropsFromDBTimezone(rows[0]) : null;
  }

  async getRoster(organization: number, date: string) {
    return this.db
      .select({
        student: Student.id,
        number: Student.studentNumber,
        name: User.name,
        team: Team.name,
      })
      .from(OrganizationMember)
      .innerJoin(
        Student,
        and(
          eq(Student.id, OrganizationMember.studentId),
          isNull(Student.deletedAt),
        ),
      )
      .innerJoin(User, and(eq(User.id, Student.userId), isNull(User.deletedAt)))
      .leftJoin(
        TeamMember,
        and(
          eq(TeamMember.studentId, Student.id),
          isNull(TeamMember.deletedAt),
          activeOn(TeamMember.startTerm, TeamMember.endTerm, date),
        ),
      )
      .leftJoin(
        Team,
        and(
          eq(Team.id, TeamMember.teamId),
          eq(Team.organizationId, organization),
          isNull(Team.deletedAt),
          activeOn(Team.startTerm, Team.endTerm, date),
        ),
      )
      .where(
        and(
          eq(OrganizationMember.organizationId, organization),
          isNull(OrganizationMember.deletedAt),
          activeOn(
            OrganizationMember.startTerm,
            OrganizationMember.endTerm,
            date,
          ),
        ),
      )
      .orderBy(asc(Student.studentNumber));
  }

  async getTeams(organization: number, date: string) {
    return this.db
      .select({ name: Team.name })
      .from(Team)
      .where(
        and(
          eq(Team.organizationId, organization),
          isNull(Team.deletedAt),
          activeOn(Team.startTerm, Team.endTerm, date),
        ),
      )
      .orderBy(asc(Team.name));
  }

  async getHeadPerson(organization: number, date: string) {
    return this.db
      .select({ name: User.name })
      .from(OrganizationPresident)
      .innerJoin(
        Student,
        and(
          eq(Student.id, OrganizationPresident.studentId),
          isNull(Student.deletedAt),
        ),
      )
      .innerJoin(User, and(eq(User.id, Student.userId), isNull(User.deletedAt)))
      .where(
        and(
          eq(OrganizationPresident.organizationId, organization),
          eq(OrganizationPresident.organizationPresidentTypeEnum, 1),
          isNull(OrganizationPresident.deletedAt),
          activeOn(
            OrganizationPresident.startTerm,
            OrganizationPresident.endTerm,
            date,
          ),
        ),
      );
  }
}
