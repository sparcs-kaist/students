"use client";

import { format } from "date-fns";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import FlexWrapper from "@sparcs-students/web/common/components/FlexWrapper";
import PageTitle from "@sparcs-students/web/common/components/PageTitle";
import Typography from "@sparcs-students/web/common/components/Typography";
import BreadCrumb from "@sparcs-students/web/common/components/BreadCrumb";
import ViewResult from "@sparcs-students/web/features/document-lookup/components/ViewResult";
import ProposalLookupSearch from "@sparcs-students/web/features/document-lookup/project/components/ProposalLookupSearch";
import ViewerProjectProposalFrame from "@sparcs-students/web/features/document-lookup/project/frames/ViewerProjectProposalFrame";
import { useProposalLookup } from "@sparcs-students/web/features/document-lookup/project/services/proposalLookupApi";

const Proposal = () => {
  const { id } = useParams<{ id: string }>();
  const searchParams = useSearchParams();
  const router = useRouter();
  const report = useProposalLookup(
    Number(id),
    Number(searchParams.get("semester")),
    searchParams.get("date") ?? undefined,
  );
  const result = report.data;
  const query = new URLSearchParams(searchParams.toString());
  if (result?.date) query.set("date", result.date);
  const changeDate = (date: Date) => {
    query.set("date", format(date, "yyyy-MM-dd"));
    router.push(`?${query}`);
  };
  let message = "";
  if (report.invalidParams)
    message =
      "조회 조건이 올바르지 않습니다. 단체와 학기를 다시 선택해 주세요.";
  else if (report.isPending) message = "사업계획서를 불러오는 중입니다.";
  else if (report.isError)
    message =
      "제출본을 불러오지 못했습니다. 조회 조건과 제출 날짜를 확인해 주세요.";

  return (
    <FlexWrapper direction="column" gap={48}>
      <FlexWrapper direction="column" gap={10}>
        <PageTitle>예결산 조회</PageTitle>
        <BreadCrumb
          items={[
            { name: "예결산 조회", path: "/document-lookup" },
            {
              name: "사업계획서",
              path: `/document-lookup/project-proposal/result/${id}?${query}`,
            },
          ]}
        />
      </FlexWrapper>
      <ProposalLookupSearch key={searchParams.toString()} />
      {message && <Typography>{message}</Typography>}
      {!message && result && (
        <>
          {result.date ? (
            <ViewResult
              fileName={`${result.organization.name} 사업계획서`}
              organization={result.organization.name}
              period={`${result.semester.year}년 ${result.semester.isSpring ? "상반기" : "하반기"}`}
              headPerson={result.headPerson ?? "-"}
              submitDate={new Date(`${result.date}T00:00:00`)}
              dateList={result.dates.map(date => new Date(`${date}T00:00:00`))}
              handleDateChange={changeDate}
            />
          ) : (
            <Typography>
              해당 단체·학기에 제출된 사업계획서와 운영계획이 없습니다.
            </Typography>
          )}
          <ViewerProjectProposalFrame
            result={result}
            query={query.toString()}
          />
        </>
      )}
    </FlexWrapper>
  );
};
export default Proposal;
