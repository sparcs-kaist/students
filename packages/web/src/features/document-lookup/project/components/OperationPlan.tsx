import React from "react";

import FlexWrapper from "@sparcs-students/web/common/components/FlexWrapper";
import Typography from "@sparcs-students/web/common/components/Typography";
import TextInput from "@sparcs-students/web/common/components/Forms/TextInput";
import GroupList from "@sparcs-students/web/features/document-lookup/project/components/GroupList";
import { GroupProps } from "@sparcs-students/web/features/document-lookup/project/components/_atomic/GroupDetail";
import Image from "next/image";
import styled from "styled-components";
import { UserPermission } from "@sparcs-students/web/constants/userPermission";
import MemberTable, {
  MemberProps,
} from "@sparcs-students/web/features/document-lookup/project/components/MemberTable";

export interface OperationPlanProps {
  memberData: MemberProps[];
  note: string;
  groupList: GroupProps[];
  imagePath: string;
  isProposal?: boolean;
  userPermission?: UserPermission;
}

const StyledImage = styled(Image)`
  width: 70%;
  height: auto;
`;

const OperationPlan: React.FC<OperationPlanProps> = ({
  memberData,
  note,
  groupList,
  imagePath,
  isProposal = true,
  userPermission = UserPermission.Viewer,
}) => (
  <FlexWrapper direction="column" gap={60}>
    <FlexWrapper direction="column" gap={16}>
      <Typography fs={24} lh={30} color="BLACK" fw="BOLD">
        {isProposal ? "운영계획" : "운영보고"}
      </Typography>
      <MemberTable
        data={memberData}
        editable={userPermission === UserPermission.Manager}
      />
    </FlexWrapper>
    <FlexWrapper direction="column" gap={16}>
      <Typography fs={20} lh={28} color="BLACK" fw="SEMIBOLD">
        비고
      </Typography>
      <TextInput placeholder="비고 입력" value={note} constant />
    </FlexWrapper>
    <GroupList
      data={groupList}
      isEditable={userPermission === UserPermission.Manager}
    />
    <FlexWrapper direction="column" gap={16}>
      <Typography fs={20} lh={28} color="BLACK" fw="SEMIBOLD">
        조직도
      </Typography>
      {imagePath ? (
        <StyledImage
          src={imagePath.startsWith("https://") ? imagePath : `/${imagePath}`}
          alt="조직도"
          width={1200}
          height={800}
          sizes="100vw"
          unoptimized
        />
      ) : (
        <Typography>등록된 조직도가 없습니다.</Typography>
      )}
    </FlexWrapper>
  </FlexWrapper>
);

export default OperationPlan;
