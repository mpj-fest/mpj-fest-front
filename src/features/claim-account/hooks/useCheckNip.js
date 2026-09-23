import { useMutation } from "@tanstack/react-query";
import { claimApi } from "../api/claimApi";

/** Cek pesantren berdasarkan NIP (sebelum klaim). */
export const useCheckNip = () =>
  useMutation({
    mutationFn: claimApi.checkNip,
  });

/** Buat akun Admin Pesantren memakai NIP. */
export const useClaimPesantren = () =>
  useMutation({
    mutationFn: claimApi.claimPesantren,
  });
