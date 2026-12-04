import { useMutation } from "@tanstack/react-query";

import { deleteSubmission } from "../api/submissionsApi";

export function useDeleteSubmission() {
  return useMutation({
    mutationFn: deleteSubmission,
  });
}
