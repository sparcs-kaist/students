import { HttpStatusCode } from "axios";
import { z } from "zod";
import { registry } from "@sparcs-students/interface/open-api";
import {
  zProposalLookupQuery,
  zSubmissionDate,
} from "../type/proposal-lookup.type";

/**
 * @version v0.1
 * @description 단체·학기별 사업계획서와 운영계획의 제출일 목록을 최신순으로 조회합니다.
 */

const url = () => "/student/proposals/project-proposals/lookup/dates";
const method = "GET";
export const ApiPrp115RequestUrl =
  "/student/proposals/project-proposals/lookup/dates";

const requestParam = z.object({});
const requestQuery = zProposalLookupQuery;
const requestBody = z.object({});
const responseBodyMap = {
  [HttpStatusCode.Ok]: z.object({ dates: z.array(zSubmissionDate) }),
};
const responseErrorMap = {};

const apiPrp115 = {
  url,
  method,
  requestParam,
  requestQuery,
  requestBody,
  responseBodyMap,
  responseErrorMap,
};

type ApiPrp115RequestParam = z.infer<typeof apiPrp115.requestParam>;
type ApiPrp115RequestQuery = z.infer<typeof apiPrp115.requestQuery>;
type ApiPrp115RequestBody = z.infer<typeof apiPrp115.requestBody>;
type ApiPrp115ResponseOk = z.infer<(typeof apiPrp115.responseBodyMap)[200]>;

export default apiPrp115;

export type {
  ApiPrp115RequestParam,
  ApiPrp115RequestQuery,
  ApiPrp115RequestBody,
  ApiPrp115ResponseOk,
};

registry.registerPath({
  tags: ["Proposal"],
  method: "get",
  path: ApiPrp115RequestUrl,
  summary: "PRP-115: 사업계획서·운영계획 제출일 목록",
  request: { query: apiPrp115.requestQuery },
  responses: {
    [HttpStatusCode.Ok]: {
      description: "최신순 제출일 목록",
      content: {
        "application/json": { schema: apiPrp115.responseBodyMap[200] },
      },
    },
  },
});
