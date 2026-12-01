import { HttpStatusCode } from "axios";
import { z } from "zod";
import { registry } from "@sparcs-students/interface/open-api";
import { zProposalLookupOptions } from "../type/proposal-lookup.type";

/**
 * @version v0.1
 * @description 사업계획서 조회 조건에 사용할 실제 단체·학기 목록을 조회합니다.
 */

const url = () => "/student/proposals/project-proposals/lookup/options";
const method = "GET";
export const ApiPrp110RequestUrl =
  "/student/proposals/project-proposals/lookup/options";

const requestParam = z.object({});
const requestQuery = z.object({});
const requestBody = z.object({});
const responseBodyMap = {
  [HttpStatusCode.Ok]: zProposalLookupOptions,
};
const responseErrorMap = {};

const apiPrp110 = {
  url,
  method,
  requestParam,
  requestQuery,
  requestBody,
  responseBodyMap,
  responseErrorMap,
};

type ApiPrp110RequestParam = z.infer<typeof apiPrp110.requestParam>;
type ApiPrp110RequestQuery = z.infer<typeof apiPrp110.requestQuery>;
type ApiPrp110RequestBody = z.infer<typeof apiPrp110.requestBody>;
type ApiPrp110ResponseOk = z.infer<(typeof apiPrp110.responseBodyMap)[200]>;

export default apiPrp110;

export type {
  ApiPrp110RequestParam,
  ApiPrp110RequestQuery,
  ApiPrp110RequestBody,
  ApiPrp110ResponseOk,
};

registry.registerPath({
  tags: ["Proposal"],
  method: "get",
  path: ApiPrp110RequestUrl,
  summary: "PRP-110: 사업계획서 조회 조건",
  responses: {
    [HttpStatusCode.Ok]: {
      description: "단체·학기 목록",
      content: {
        "application/json": { schema: apiPrp110.responseBodyMap[200] },
      },
    },
  },
});
