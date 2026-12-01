import { HttpStatusCode } from "axios";
import { z } from "zod";
import { registry } from "@sparcs-students/interface/open-api";
import {
  zProposalLookupQuery,
  zProposalLookupResult,
  zSubmissionDate,
} from "../type/proposal-lookup.type";

/**
 * @version v0.1
 * @description 선택한 제출일의 사업계획서와 운영계획을 조회합니다. 날짜 생략 시 최신 제출일을 사용합니다.
 */

const url = () => "/student/proposals/project-proposals/lookup";
const method = "GET";
export const ApiPrp116RequestUrl =
  "/student/proposals/project-proposals/lookup";

const requestParam = z.object({});
const requestQuery = zProposalLookupQuery.extend({
  date: zSubmissionDate.optional(),
});
const requestBody = z.object({});
const responseBodyMap = {
  [HttpStatusCode.Ok]: zProposalLookupResult,
};
const responseErrorMap = {};

const apiPrp116 = {
  url,
  method,
  requestParam,
  requestQuery,
  requestBody,
  responseBodyMap,
  responseErrorMap,
};

type ApiPrp116RequestParam = z.infer<typeof apiPrp116.requestParam>;
type ApiPrp116RequestQuery = z.infer<typeof apiPrp116.requestQuery>;
type ApiPrp116RequestBody = z.infer<typeof apiPrp116.requestBody>;
type ApiPrp116ResponseOk = z.infer<(typeof apiPrp116.responseBodyMap)[200]>;

export default apiPrp116;

export type {
  ApiPrp116RequestParam,
  ApiPrp116RequestQuery,
  ApiPrp116RequestBody,
  ApiPrp116ResponseOk,
};

registry.registerPath({
  tags: ["Proposal"],
  method: "get",
  path: ApiPrp116RequestUrl,
  summary: "PRP-116: 사업계획서·운영계획 제출본 조회",
  description:
    "단체·학기·제출일로 조회합니다. 날짜를 생략하면 최신 제출일을 사용하며, 미제출 작성본은 반환하지 않습니다.",
  request: { query: apiPrp116.requestQuery },
  responses: {
    [HttpStatusCode.Ok]: {
      description: "선택한 날짜의 제출본",
      content: {
        "application/json": { schema: apiPrp116.responseBodyMap[200] },
      },
    },
  },
});
