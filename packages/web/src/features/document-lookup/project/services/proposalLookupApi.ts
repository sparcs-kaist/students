import { useQuery } from "@tanstack/react-query";
import apiPrp110 from "@sparcs-students/interface/api/proposal/endpoint/apiPrp110";
import apiPrp116 from "@sparcs-students/interface/api/proposal/endpoint/apiPrp116";
import { axiosClient } from "@sparcs-students/web/lib/axios";

export const useProposalLookupOptions = () =>
  useQuery({
    queryKey: ["proposal-lookup-options"],
    queryFn: async ({ signal }) => {
      const response = await axiosClient.get(apiPrp110.url(), { signal });
      return apiPrp110.responseBodyMap[200].parse(response.data);
    },
  });

export const useProposalLookup = (
  organization: number,
  semester: number,
  date?: string,
) => {
  const params = apiPrp116.requestQuery.safeParse({
    organization,
    semester,
    ...(date ? { date } : {}),
  });
  const report = useQuery({
    queryKey: ["proposal-lookup", organization, semester, date ?? "latest"],
    enabled: params.success,
    queryFn: async ({ signal }) => {
      const query = apiPrp116.requestQuery.parse({
        organization,
        semester,
        ...(date ? { date } : {}),
      });
      const response = await axiosClient.get(apiPrp116.url(), {
        params: query,
        signal,
      });
      return apiPrp116.responseBodyMap[200].parse(response.data);
    },
    retry: false,
    staleTime: 0,
  });
  return { ...report, invalidParams: !params.success };
};
