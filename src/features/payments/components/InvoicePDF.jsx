import React from "react";
import {
  Document,
  Page,
  Text,
  View,
  StyleSheet,
  Image,
} from "@react-pdf/renderer";

const formatIDR = (value) =>
  "Rp " + Number(value || 0).toLocaleString("id-ID");

const styles = StyleSheet.create({
  // ✅ FULL WHITE PAGE (FIX REQUEST KAMU)
  page: {
    backgroundColor: "#ffffff",
    padding: 32,
    fontSize: 10,
  },

  // 📌 KOP SURAT (SIAP KALAU NANTI MAU DIPAKAI)
  kopSurat: {
    marginBottom: 14,
    paddingBottom: 10,
    borderBottom: "1 solid #e2e8f0",
  },

  kopTitle: {
    color : "#256a4a",
    fontSize: 14,
    fontWeight: 700,
  },

  kopSub: {
    fontSize: 9,
    color: "#64748b",
    marginTop: 2,
  },

  // HEADER INVOICE (TIDAK ADA CARD)
  topBar: {
    backgroundColor: "#2a7d4b",
    padding: 16,
    color: "#ffffff",
    marginBottom: 14,
  },

  topRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },

  title: {
    fontSize: 14,
    fontWeight: 700,
    letterSpacing: 2,
  },

  invoiceNo: {
    fontSize: 10,
    marginTop: 4,
    opacity: 0.9,
  },

  status: {
    fontSize: 9,
    padding: "4 8",
    backgroundColor: "#e4f1e7",
    color: "#256a4a",
    borderRadius: 6,
  },

  sectionTitle: {
    fontSize: 9,
    color: "#94a3b8",
    marginBottom: 10,
    letterSpacing: 1.5,
    textTransform: "uppercase",
    marginTop: 12,
  },

  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
  },

  box: {
    width: "48%",
    border: "1 solid #e2e8f0",
    borderRadius: 6,
    padding: 10,
    marginBottom: 10,
  },

  label: {
    fontSize: 8,
    color: "#94a3b8",
    marginBottom: 4,
  },

  value: {
    fontSize: 10,
    fontWeight: 600,
    color: "#0f172a",
  },

  payment: {
    marginTop: 8,
    border: "1 solid #e2e8f0",
  },

  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    padding: 10,
  },

  total: {
    flexDirection: "row",
    justifyContent: "space-between",
    padding: 12,
    backgroundColor: "#eef7f0",
    fontSize: 11,
    fontWeight: 700,
    color: "#256a4a",
  },

  qrWrap: {
    marginTop: 20,
    paddingTop: 14,
    borderTop: "1 dashed #cbd5e1",
    textAlign: "center",
  },

  qrImg: {
    width: 130,
    height: 130,
    marginTop: 10,
    alignSelf: "center",
  },
});

const LABEL_STATUS = {
  settlement: "Lunas",
  success: "Lunas",
  pending: "Menunggu Pembayaran",
  menunggu_verifikasi: "Menunggu Verifikasi",
  expired: "Hangus",
  expire: "Hangus",
};

export default function InvoicePDF({ invoice, orderId, qrGambar }) {
  if (!invoice) return null;

  return (
    <Document>
      <Page size="A4" style={styles.page}>

        {/* 📌 KOP SURAT (READY FOR FUTURE) */}
        <View style={styles.kopSurat}>
          <Text style={styles.kopTitle}>Media Pondok Jawa Timur (MPJ)</Text>
          <Text style={styles.kopSub}>
            Komunitas Media Pondok Pesantren se-Jawa Timur
          </Text>
          <Text style={styles.kopSub}>
            Jl. Raya Candi VI C No.303, Karangbesuki, Kec. Sukun, Kota Malang, Jawa Timur 65146 • media.pondokjatim@gmail.com
          </Text>
        </View>

        {/* HEADER */}
        <View style={styles.topBar}>
          <View style={styles.topRow}>
            <View>
              <Text style={styles.title}>TAGIHAN</Text>
              <Text style={styles.invoiceNo}>
                {invoice.invoice_number}
              </Text>
            </View>

            <Text style={styles.status}>
              {LABEL_STATUS[invoice.status_pembayaran] || "Menunggu Pembayaran"}
            </Text>
          </View>
        </View>

        {/* CONTENT */}
        <View>

          {/* EVENT INFO */}
          <Text style={styles.sectionTitle}>Informasi Event</Text>

          <View style={styles.grid}>
            <View style={styles.box}>
              <Text style={styles.label}>Nama Event</Text>
              <Text style={styles.value}>
                {invoice.item?.event_name}
              </Text>
            </View>

            <View style={styles.box}>
              <Text style={styles.label}>Lokasi</Text>
              <Text style={styles.value}>
                {invoice.item?.location}
              </Text>
            </View>

            <View style={styles.box}>
              <Text style={styles.label}>No. pesanan</Text>
              <Text style={styles.value}>{orderId}</Text>
            </View>

            <View style={styles.box}>
              <Text style={styles.label}>No. tagihan</Text>
              <Text style={styles.value}>
                {invoice.invoice_number}
              </Text>
            </View>
          </View>

          {/* PAYMENT */}
          <Text style={styles.sectionTitle}>
            Detail Pembayaran
          </Text>

          <View style={styles.payment}>
            {(invoice.items ?? []).length > 0 ? (
              (invoice.items ?? []).map((row) => (
                <View style={styles.row} key={row.registration_id}>
                  <Text>
                    {row.peserta_nama ? `${row.peserta_nama}: ` : ""}
                    {row.event_name}
                    {row.discount > 0
                      ? ` · potongan ${formatIDR(row.discount)}${row.discount_label ? ` (${row.discount_label})` : ""}`
                      : ""}
                  </Text>
                  <Text>{formatIDR(row.price)}</Text>
                </View>
              ))
            ) : (
              <View style={styles.row}>
                <Text>Tiket Event</Text>
                <Text>{formatIDR(invoice.item?.price)}</Text>
              </View>
            )}

            {Number(invoice.payment_summary?.discount ?? 0) > 0 && (
              <View style={styles.row}>
                <Text>Potongan acara</Text>
                <Text>− {formatIDR(invoice.payment_summary.discount)}</Text>
              </View>
            )}

            {Number(invoice.payment_summary?.kode_unik ?? 0) > 0 && (
              <View style={styles.row}>
                <Text>Kode unik transfer</Text>
                <Text>{invoice.payment_summary.kode_unik}</Text>
              </View>
            )}

            {(invoice.payment_accounts ?? []).length > 0 && (
              <View style={{ marginTop: 10 }}>
                <Text style={styles.label}>Rekening Pembayaran</Text>
                {(invoice.payment_accounts ?? []).map((akun, i) => (
                  <Text key={i} style={styles.value}>
                    {akun.bank} · {akun.account_number}
                    {akun.account_name ? ` · a.n. ${akun.account_name}` : ""}
                  </Text>
                ))}
              </View>
            )}

            <View style={styles.total}>
              <Text>Total Transfer</Text>
              <Text>
                {formatIDR(
                  invoice.payment_summary?.total_transfer ??
                    invoice.payment_summary?.total_pay ??
                    invoice.item?.price,
                )}
              </Text>
            </View>
          </View>

          {/* QR — hanya untuk pembayaran LUNAS & event NON-LOMBA.
              Server mengirim qr_code_raw=null bila belum memenuhi syarat. */}
          {invoice.ticket?.qr_code_raw && qrGambar ? (
            <View style={styles.qrWrap}>
              <Text style={{ fontWeight: 700 }}>
                QR tiket masuk
              </Text>
              <Text style={{ fontSize: 9, color: "#64748b" }}>
                Tunjukkan QR ini ke petugas saat datang
              </Text>

              <Image
                style={styles.qrImg}
                src={qrGambar}
              />
            </View>
          ) : (
            <View style={styles.qrWrap}>
              <Text style={{ fontWeight: 700, color: "#334155" }}>
                {invoice.ticket?.event_jenis === "lomba"
                  ? "Event ini tidak menggunakan tiket QR"
                  : "QR tiket belum tersedia"}
              </Text>
              <Text style={{ fontSize: 9, color: "#64748b" }}>
                {invoice.ticket?.event_jenis === "lomba"
                  ? "Lomba tidak memerlukan tiket akses."
                  : "QR akses acara akan muncul setelah pembayaran Anda lunas."}
              </Text>
            </View>
          )}

        </View>
      </Page>
    </Document>
  );
}