import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  getTrashItems,
  restoreTrashItem,
  forceDeleteTrashItem,
} from "../api/trashApi";

const KEY = ["trash"];

export const useTrashItems = (type) =>
  useQuery({
    queryKey: [...KEY, type || "all"],
    queryFn: () => getTrashItems(type),
  });

export const useRestoreTrashItem = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: restoreTrashItem,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: KEY });
      queryClient.invalidateQueries({ queryKey: ["festivals"] });
      queryClient.invalidateQueries({ queryKey: ["events"] });
      queryClient.invalidateQueries({ queryKey: ["timelines"] });
      queryClient.invalidateQueries({ queryKey: ["contact-numbers"] });
      queryClient.invalidateQueries({ queryKey: ["pesantren-admins"] });
    },
  });
};

export const useForceDeleteTrashItem = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: forceDeleteTrashItem,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: KEY });
    },
  });
};
