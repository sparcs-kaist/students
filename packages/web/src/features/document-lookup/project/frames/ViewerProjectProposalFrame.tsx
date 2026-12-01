import FlexWrapper from "@sparcs-students/web/common/components/FlexWrapper";
import Typography from "@sparcs-students/web/common/components/Typography";
import { ProposalLookupResult } from "@sparcs-students/interface/api/proposal/type/proposal-lookup.type";
import ProjectTable from "../components/ProjectTable";
import OperationPlan from "../components/OperationPlan";

const ViewerProjectProposalFrame = ({
  result,
  query,
}: {
  result: ProposalLookupResult;
  query: string;
}) => (
  <FlexWrapper direction="column" gap={60}>
    <ProjectTable
      pageId={result.organization.id}
      query={query}
      isProposal
      data={result.projects.map(project => ({
        id: String(project.id),
        name: project.name,
        projectPeriod: `${project.startTerm ?? "미정"} ~ ${project.endTerm ?? "미정"}`,
        status: project.status,
      }))}
    />
    {result.operation ? (
      <OperationPlan
        memberData={result.operation.members}
        note={result.operation.note ?? ""}
        imagePath={result.operation.diagramUrl ?? ""}
        groupList={result.operation.groups.map(group => ({
          ...group,
          summary: "",
          projectName: result.projects
            .filter(project => project.team === group.name)
            .map(project => project.name)
            .join(", "),
        }))}
      />
    ) : (
      <FlexWrapper direction="column" gap={16}>
        <Typography fs={24} lh={30} fw="BOLD">
          운영계획
        </Typography>
        <Typography>해당 날짜에 제출된 운영계획이 없습니다.</Typography>
      </FlexWrapper>
    )}
  </FlexWrapper>
);
export default ViewerProjectProposalFrame;
