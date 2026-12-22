import { useQuery } from "@tanstack/react-query";

import {
  fetchSubmissions,
  fetchSubmissionDetail,
} from "../api/judgeApi";

/**
 * Daftar karya untuk juri (server-side pagination + pencarian + saringan).
 * `params` = { page, per_page, q, status }.
 */
export const useJudgeSubmissions = (params = {}) => {
  return useQuery({
    queryKey: ["judge-submissions", params],
    queryFn: () => fetchSubmissions(params),
  });
};

export const useJudgeSubmissionDetail = (
  submissionId
) => {
  return useQuery({
    queryKey: [
      "judge-submission",
      submissionId,
    ],
    queryFn: () =>
      fetchSubmissionDetail(
        submissionId
      ),
    enabled: !!submissionId,
  });
};
