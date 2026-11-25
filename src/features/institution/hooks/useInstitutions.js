import { useQuery } from "@tanstack/react-query";

import { institutionApi } from "../api/institutionApi";

/** Lembaga milik user yang login (sumber MPJApps). */
export const useMyInstitutions = (options = {}) =>
  useQuery({
    queryKey: ["my-institutions"],
    queryFn: institutionApi.myInstitutions,
    enabled: options.enabled ?? true,
  });

/** Pencarian lembaga. */
export const useInstitutionSearch = (search = "") =>
  useQuery({
    queryKey: ["institutions", search],
    queryFn: () => institutionApi.search(search),
    enabled: search.length === 0 || search.length >= 3,
  });

/** Anggota sebuah lembaga (hanya untuk Admin Pesantren terkait / panitia). */
export const useInstitutionMembers = (mpjappsId, params = {}) =>
  useQuery({
    queryKey: ["institution-members", mpjappsId, params],
    queryFn: () => institutionApi.members(mpjappsId, params),
    enabled: !!mpjappsId,
  });

/** Kontak Admin Pesantren untuk anggota biasa (halaman Minta Didaftarkan). */
export const useInstitutionAdminContact = (mpjappsId) =>
  useQuery({
    queryKey: ["institution-admin-contact", mpjappsId],
    queryFn: () => institutionApi.adminContact(mpjappsId),
    enabled: !!mpjappsId,
    retry: false,
  });
