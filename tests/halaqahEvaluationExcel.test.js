import { test } from 'node:test';
import assert from 'node:assert/strict';
import ExcelJS from 'exceljs';
import { buildRekapEvaluasiWorkbook } from '../src/utils/halaqahEvaluationExcel.js';

const rekap = {
  title: 'Evaluasi Halaqah',
  form_version: 1,
  total_responses: 2,
  pertanyaan: [
    { id: 'materi', label: 'Kualitas materi', type: 'rating' },
    { id: 'komisi', label: 'Komisi', type: 'single' },
    { id: 'saran', label: 'Saran', type: 'paragraph' },
  ],
  ringkasan: [
    { id: 'materi', label: 'Kualitas materi', type: 'rating', jumlah: 2, rata_rata: 4.5, distribusi: { 4: 1, 5: 1 } },
    { id: 'komisi', label: 'Komisi', type: 'single', jumlah: 2, pilihan: [
      { id: 'tematik', label: 'Tematik', jumlah: 1 },
      { id: 'organisasi', label: 'Organisasi', jumlah: 1 },
    ] },
    { id: 'saran', label: 'Saran', type: 'paragraph', jumlah: 1, jawaban: ['Bagus'] },
  ],
  responden: [
    { registration_id: 1, peserta: 'Aisyah', jenis_kelamin: 'putri', dikirim: '2026-12-20T10:00:00+07:00',
      answers: { materi: 5, komisi: 'tematik', saran: 'Bagus' } },
    { registration_id: 2, peserta: 'Umar', jenis_kelamin: null, dikirim: '2026-12-20T11:00:00+07:00',
      answers: { materi: 4, komisi: 'organisasi' } },
  ],
};

async function baca(wb) {
  const parsed = new ExcelJS.Workbook();
  await parsed.xlsx.load(await wb.xlsx.writeBuffer());
  return parsed;
}

function baris(sheet) {
  const header = sheet.views[0].ySplit;
  const keys = sheet.getRow(header).values.slice(1);
  return Array.from({ length: sheet.rowCount - header }, (_, i) =>
    Object.fromEntries(keys.map((key, col) => [key, sheet.getRow(header + i + 1).getCell(col + 1).value])));
}

test('rekap evaluasi punya lembar Ringkasan dan Jawaban Peserta', async () => {
  const wb = await baca(await buildRekapEvaluasiWorkbook({ rekap, eventName: 'MPJ Fest ke-7' }));
  const ringkasan = wb.getWorksheet('Ringkasan');
  const jawaban = wb.getWorksheet('Jawaban Peserta');
  assert.ok(ringkasan && jawaban);
});

test('lembar Ringkasan memuat rata-rata rating dan distribusi pilihan', async () => {
  const wb = await baca(await buildRekapEvaluasiWorkbook({ rekap, eventName: 'MPJ Fest ke-7' }));
  const rows = baris(wb.getWorksheet('Ringkasan'));
  assert.equal(rows.length, 3);
  assert.equal(rows[0]['Pertanyaan'], 'Kualitas materi');
  assert.equal(rows[0]['Rata-rata'], 4.5);
  assert.match(rows[0]['Rincian / Distribusi'], /4: 1/);
  assert.match(rows[1]['Rincian / Distribusi'], /Tematik: 1/);
});

test('lembar Jawaban Peserta memuat kolom gender dan label opsi terurai', async () => {
  const wb = await baca(await buildRekapEvaluasiWorkbook({ rekap, eventName: 'MPJ Fest ke-7' }));
  const rows = baris(wb.getWorksheet('Jawaban Peserta'));
  assert.equal(rows.length, 2);
  assert.equal(rows[0]['Nama Peserta'], 'Aisyah');
  assert.equal(rows[0]['Jenis Kelamin'], 'Putri');
  assert.equal(rows[0]['Komisi'], 'Tematik');
  assert.equal(rows[0]['Kualitas materi'], 5);
  assert.equal(rows[1]['Jenis Kelamin'], '—');
  assert.equal(rows[1]['Saran'], '—');
});
