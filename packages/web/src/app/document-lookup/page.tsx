"use client";

import { Suspense } from "react";
import FlexWrapper from "@sparcs-students/web/common/components/FlexWrapper";
import PageTitle from "@sparcs-students/web/common/components/PageTitle";
import BreadCrumb from "@sparcs-students/web/common/components/BreadCrumb";
import ProposalLookupSearch from "@sparcs-students/web/features/document-lookup/project/components/ProposalLookupSearch";

const DocumentLookup = () => (
  <FlexWrapper direction="column" gap={48}>
    <FlexWrapper direction="column" gap={10}>
      <PageTitle>예결산 조회</PageTitle>
      <BreadCrumb items={[{ name: "예결산 조회", path: "/document-lookup" }]} />
    </FlexWrapper>
    <Suspense fallback={null}>
      <ProposalLookupSearch />
    </Suspense>
  </FlexWrapper>
);
export default DocumentLookup;
