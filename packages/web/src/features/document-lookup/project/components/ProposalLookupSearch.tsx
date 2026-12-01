"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { getDisplayNameOrganizationTypeEnum } from "@sparcs-students/interface/common/enum/organization.enum";
import FlexWrapper from "@sparcs-students/web/common/components/FlexWrapper";
import Typography from "@sparcs-students/web/common/components/Typography";
import ModalTableButton from "@sparcs-students/web/common/components/Buttons/ModalTableButton";
import { DocumentType } from "@sparcs-students/web/common/components/SelectCard/DocumentTypeSelectCard";
import ThreeInput, {
  ThreeInputItem,
} from "@sparcs-students/web/features/document-lookup/components/ThreeInput";
import { mockData } from "@sparcs-students/web/features/document-lookup/components/ThreeInput/mock";
import { useProposalLookupOptions } from "../services/proposalLookupApi";

const ProposalLookupSearch = () => {
  const params = useSearchParams();
  const router = useRouter();
  const options = useProposalLookupOptions();
  const [year, setYear] = useState(
    Number(params.get("year")) || new Date().getFullYear(),
  );
  const [isSpring, setIsSpring] = useState<boolean | null>(
    params.has("isSpring") ? params.get("isSpring") === "true" : null,
  );
  const [type, setType] = useState<DocumentType | null>(
    params.get("type") as DocumentType | null,
  );
  const [selectedKey, setSelectedKey] = useState<string | null>(
    params.get("key"),
  );
  const [selectedValue, setSelectedValue] = useState<string | null>(
    params.get("value"),
  );
  const [selectedId, setSelectedId] = useState<number | null>(
    Number(params.get("id")) || null,
  );
  const isProposal = type === DocumentType.ProjectProposal;

  const actualItems = useMemo<ThreeInputItem[]>(
    () =>
      options.data?.semesters.map(semester => {
        const groups = new Map<
          number,
          { label: string; value: string; id: number }[]
        >();
        options.data.organizations
          .filter(org => org.semesterIds.includes(semester.id))
          .forEach(org => {
            const values = groups.get(org.type) ?? [];
            values.push({ label: org.name, value: String(org.id), id: org.id });
            groups.set(org.type, values);
          });
        return {
          id: semester.id,
          label: `${semester.year}년도`,
          year: semester.year,
          value: {
            isSpring: semester.isSpring,
            documentType: {
              types: [DocumentType.ProjectProposal],
              selectedType: DocumentType.ProjectProposal,
              organization: [...groups].map(([group, values]) => ({
                key: {
                  label: getDisplayNameOrganizationTypeEnum(group) || "기타",
                  value: String(group),
                },
                values,
              })),
            },
          },
        };
      }) ?? [],
    [options.data],
  );
  const items = isProposal || type === null ? actualItems : mockData;
  useEffect(() => {
    if (items.length && !items.some(item => item.year === year))
      setYear(items[0].year);
  }, [items, year]);

  const selected = items.find(
    item =>
      item.year === year &&
      item.value.isSpring === isSpring &&
      item.value.documentType.selectedType === type,
  );
  const organization = selected?.value.documentType.organization
    .find(group => group.key.value === selectedKey)
    ?.values.find(
      value => value.value === selectedValue && value.id === selectedId,
    );
  const ready = Boolean(
    organization && selected && (!isProposal || !options.isError),
  );
  const resetSelection = () => {
    setSelectedKey(null);
    setSelectedValue(null);
    setSelectedId(null);
  };
  const lookup = () => {
    if (
      !ready ||
      !selected ||
      !organization ||
      selectedId === null ||
      isSpring === null ||
      !type
    )
      return;
    const query = new URLSearchParams({
      id: String(selectedId),
      year: String(year),
      isSpring: String(isSpring),
      type,
      key: selectedKey ?? "",
      value: organization.label,
    });
    if (isProposal) {
      query.set("semester", String(selected.id));
      query.set("value", String(selectedId));
    }
    const paths = {
      [DocumentType.ProjectProposal]: "project-proposal",
      [DocumentType.ProjectReport]: "project-report",
      [DocumentType.BudgetProposal]: "budget-proposal",
      [DocumentType.BudgetReport]: "budget-report",
    };
    const path = paths[type as keyof typeof paths];
    if (path)
      router.push(`/document-lookup/${path}/result/${selectedId}?${query}`);
  };

  return (
    <FlexWrapper direction="column" gap={32}>
      <Typography fs={24} lh={30} fw="SEMIBOLD">
        조회 가이드
      </Typography>
      <ThreeInput
        itemList={items}
        year={year}
        setYear={value => {
          setYear(value);
          resetSelection();
        }}
        isSpring={isSpring}
        setIsSpring={value => {
          setIsSpring(value);
          resetSelection();
        }}
        type={type}
        setType={value => {
          setType(value);
          resetSelection();
        }}
        selectedKey={selectedKey}
        setSelectedKey={setSelectedKey}
        selectedValue={selectedValue}
        setSelectedValue={setSelectedValue}
        setSelectedId={setSelectedId}
      />
      {isProposal && options.isPending && (
        <Typography>조회 조건을 불러오는 중입니다.</Typography>
      )}
      {isProposal && options.isError && (
        <Typography>
          조회 조건을 불러오지 못했습니다. 잠시 후 다시 시도해 주세요.
        </Typography>
      )}
      {isProposal && options.isSuccess && !actualItems.length && (
        <Typography>등록된 학기가 없습니다.</Typography>
      )}
      <ModalTableButton
        buttonText="조회"
        type={ready ? "default" : "disabled"}
        onClick={lookup}
        style={{ marginLeft: "auto" }}
      />
    </FlexWrapper>
  );
};
export default ProposalLookupSearch;
