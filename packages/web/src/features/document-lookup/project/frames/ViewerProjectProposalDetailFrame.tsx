"use client";

import { useRef } from "react";
import styled from "styled-components";
import { LookupProject } from "@sparcs-students/interface/api/proposal/type/proposal-lookup.type";
import FlexWrapper from "@sparcs-students/web/common/components/FlexWrapper";
import Typography from "@sparcs-students/web/common/components/Typography";
import Index from "@sparcs-students/web/common/components/Index";
import TextAreaWithHeader from "@sparcs-students/web/features/report/components/TextAreaWithHeader";
import { getbudgetStatusTag } from "@sparcs-students/web/common/util/tableTagList";
import DocumentTimelineTable from "../components/DocumentTimelineTable";
import { TimelineDateTypeEnum } from "../services/_mock/mockProjectTimelineData";

const ScrollAbleArea = styled.div`
  display: flex;
  flex-direction: row;
  padding: 0 20px;
  gap: 60px;
  justify-content: space-between;
`;
const ContentsArea = styled.div`
  display: flex;
  flex-direction: column;
  gap: 100px;
  width: 100%;
  overflow-x: auto;
`;

const ViewerProjectProposalDetailFrame = ({
  project,
}: {
  project: LookupProject;
}) => {
  const title = useRef<HTMLDivElement>(null);
  const period = useRef<HTMLDivElement>(null);
  const manager = useRef<HTMLDivElement>(null);
  const purpose = useRef<HTMLDivElement>(null);
  const target = useRef<HTMLDivElement>(null);
  const detail = useRef<HTMLDivElement>(null);
  const timelines = useRef<HTMLDivElement>(null);
  const budget = useRef<HTMLDivElement>(null);
  const review = useRef<HTMLDivElement>(null);
  const contents = [
    { name: "사업명, 사업개요", reference: title },
    { name: "사업 준비기간, 사업일시", reference: period },
    { name: "담당부서 / 담당자", reference: manager },
    { name: "사업 추진 목적", reference: purpose },
    { name: "사업 수혜 대상자", reference: target },
    { name: "세부 사업 내용", reference: detail },
    { name: "사업 진행 타임라인", reference: timelines },
    { name: "사업 예산안", reference: budget },
    { name: "사업계획서 검토", reference: review },
  ];
  return (
    <ScrollAbleArea>
      <ContentsArea>
        <FlexWrapper direction="row" gap={60} ref={title}>
          <TextAreaWithHeader header="사업명" contents={[project.name]} />
          <TextAreaWithHeader
            header="사업 개요"
            contents={[project.method ?? "-"]}
          />
        </FlexWrapper>
        <FlexWrapper direction="row" gap={60} ref={period}>
          <TextAreaWithHeader
            header="사업 준비 기간"
            contents={[
              `${project.prepareStartTerm ?? "미정"} ~ ${project.prepareEndTerm ?? "미정"}`,
            ]}
          />
          <TextAreaWithHeader
            header="사업 일시"
            contents={[
              `${project.startTerm ?? "미정"} ~ ${project.endTerm ?? "미정"}`,
            ]}
          />
        </FlexWrapper>
        <div ref={manager}>
          <TextAreaWithHeader
            header="담당부서 / 담당자"
            contents={[project.team ?? "미정", project.manager ?? "미정"]}
          />
        </div>
        <div ref={purpose}>
          <TextAreaWithHeader
            header="사업 추진 목적"
            contents={[project.purpose ?? "-"]}
          />
        </div>
        <div ref={target}>
          <TextAreaWithHeader
            header="사업 수혜 대상자"
            contents={[project.target ?? "-"]}
          />
        </div>
        <div ref={detail}>
          <TextAreaWithHeader
            header="세부 사업 내용"
            contents={[project.detail ?? "-"]}
          />
        </div>
        <FlexWrapper direction="column" gap={16} ref={timelines}>
          <Typography fs={24} lh={30} fw="BOLD">
            사업 진행 타임라인
          </Typography>
          <DocumentTimelineTable
            data={project.timelines.map(timeline => ({
              id: timeline.id,
              date: {
                value: [
                  new Date(`${timeline.startTerm}T00:00:00`),
                  new Date(`${timeline.endTerm}T00:00:00`),
                ],
                type: TimelineDateTypeEnum.Date,
              },
              content: timeline.detail,
              reason: timeline.note ?? "",
            }))}
          />
        </FlexWrapper>
        <TextAreaWithHeader header="비고" contents={[project.note ?? "-"]} />
        <FlexWrapper direction="column" gap={16} ref={budget}>
          <Typography fs={24} lh={30} fw="BOLD">
            사업 예산안
          </Typography>
          <Typography>사업별로 연결된 예산 정보가 없습니다.</Typography>
        </FlexWrapper>
        <div ref={review}>
          <TextAreaWithHeader
            header="사업계획서 검토"
            contents={[
              project.status === null
                ? "제출"
                : getbudgetStatusTag(project.status).text,
              project.review ?? "등록된 검토 의견이 없습니다.",
            ]}
          />
        </div>
      </ContentsArea>
      <Index title="목차" contents={contents} headerHeight={70} />
    </ScrollAbleArea>
  );
};
export default ViewerProjectProposalDetailFrame;
