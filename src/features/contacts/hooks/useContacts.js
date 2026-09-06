import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import {
  createContact,
  deleteContact,
  getAdminContacts,
  updateContact,
} from "../api/contactApi";

export function useContacts() {
  return useQuery({
    queryKey: ["admin-contact-numbers"],
    queryFn: getAdminContacts,
  });
}

export function useSaveContact() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, payload }) =>
      id ? updateContact(id, payload) : createContact(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-contact-numbers"] });
    },
  });
}

export function useDeleteContact() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: deleteContact,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-contact-numbers"] });
    },
  });
}
