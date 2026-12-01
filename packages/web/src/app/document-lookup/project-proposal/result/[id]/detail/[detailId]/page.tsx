"use client";

import { useParams, useSearchParams } from "next/navigation";
import FlexWrapper from "@sparcs-students/web/common/components/FlexWrapper";
import PageTitle from "@sparcs-students/web/common/components/PageTitle";
import Typography from "@sparcs-students/web/common/components/Typography";
import BreadCrumb from "@sparcs-students/web/common/components/BreadCrumb";
import ViewerProjectProposalDetailFrame from "@sparcs-students/web/features/document-lookup/project/frames/ViewerProjectProposalDetailFrame";
import { useProposalLookup } from "@sparcs-students/web/features/document-lookup/project/services/proposalLookupApi";

const DocumentDetailPage = () => {
  const { id, detailId } = useParams<{ id: string; detailId: string }>();
  const params = useSearchParams();
  const report = useProposalLookup(
    Number(id),
    Number(params.get("semester")),
    params.get("date") ?? undefined,
  );
  const project = report.data?.projects.find(
    item => item.id === Number(detailId),
  );
  const query = new URLSearchParams(params.toString());
  if (report.data?.date) query.set("date", report.data.date);
  let message = "";
  if (report.invalidParams)
    message =
      "조회 조건이 올바르지 않습니다. 단체와 학기를 다시 선택해 주세요.";
  else if (report.isPending) message = "사업 내용을 불러오는 중입니다.";
  else if (report.isError)
    message =
      "사업 내용을 불러오지 못했습니다. 조회 조건과 제출 날짜를 확인해 주세요.";
  else if (!project) message = "선택한 제출본에 해당 사업이 없습니다.";
  return (
    <FlexWrapper direction="column" gap={48}>
      <PageTitle>예결산 조회</PageTitle>
      <BreadCrumb
        items={[
          { name: "예결산 조회", path: "/document-lookup" },
          {
            name: "사업계획서",
            path: `/document-lookup/project-proposal/result/${id}?${query}`,
          },
          {
            name: project?.name ?? "사업 상세",
            path: `/document-lookup/project-proposal/result/${id}/detail/${detailId}?${query}`,
          },
        ]}
      />
      {message && <Typography>{message}</Typography>}
      {!message && project && (
        <ViewerProjectProposalDetailFrame project={project} />
      )}
    </FlexWrapper>
  );
};
export default DocumentDetailPage;
