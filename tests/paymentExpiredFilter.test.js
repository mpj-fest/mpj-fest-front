import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const page = readFileSync(
  new URL("../src/features/payments/pages/PaymentHistoryPage.jsx", import.meta.url),
  "utf8",
);

test("payments page offers expired status filter", () => {
  assert.match(page, /\["expired", "Hangus"\]/);
  assert.match(page, /const \{ data, isLoading, isError, isFetching, refetch \} = usePaymentHistory\([\s\S]*?statusFilter/);
});

test("mixed invoices with an expired row appear in expired filter", () => {
  assert.match(page, /const adaLunas = grup\.semua_status\.some\(\(s\) => \["settlement", "success"\]\.includes\(s\)\);/);
  assert.match(page, /const adaHangus = grup\.semua_status\.some\(\(s\) => \["expired", "expire"\]\.includes\(s\)\);[\s\S]*?grup\.status_pembayaran = adaHangus\s*\? "expired"[\s\S]*?: adaLunas\s*\? "settlement"/);
});
