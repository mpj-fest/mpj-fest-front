import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  pilihJadwalOtomatis,
  walkinReadiness,
} from '../src/features/driver/walkinForm.js';

const addon = {
  id: 3,
  arah_list: ['jemput', 'pulang'],
  slots: {
    jemput: [
      { id: 1, penuh: true },
      { id: 2, penuh: false },
    ],
    pulang: [{ id: 5, penuh: false }],
  },
};

test('auto-picks the first available slot per direction even when several exist', () => {
  const pilihan = pilihJadwalOtomatis(addon);
  assert.deepEqual(pilihan, { jemput: '2', pulang: '5' });
});

test('leaves a direction empty when all its slots are full', () => {
  const pilihan = pilihJadwalOtomatis({
    ...addon,
    slots: { jemput: [{ id: 1, penuh: true }], pulang: [{ id: 5, penuh: false }] },
  });
  assert.deepEqual(pilihan, { pulang: '5' });
});

test('button is ready with auto-picked slots and only a name (ROMLI)', () => {
  const state = walkinReadiness({
    eventId: '6',
    addonId: '3',
    arahList: addon.arah_list,
    slotTiket: pilihJadwalOtomatis(addon),
    identitas: '',
    nama: 'Rombongan Liar',
  });
  assert.equal(state.siap, true);
  assert.deepEqual(state.kurang, []);
});

test('button explains exactly what is still missing', () => {
  const state = walkinReadiness({
    eventId: '',
    addonId: '',
    arahList: ['jemput'],
    slotTiket: {},
    identitas: '',
    nama: '',
  });
  assert.equal(state.siap, false);
  assert.deepEqual(state.kurang, [
    'pilih event',
    'pilih layanan transport',
    'pilih jadwal jemput/pulang',
    'isi email/NIAM peserta atau nama (ROMLI)',
  ]);
});

test('accepts an email-only participant without a name', () => {
  const state = walkinReadiness({
    eventId: '6',
    addonId: '1',
    arahList: ['jemput'],
    slotTiket: { jemput: '7' },
    identitas: 'peserta@contoh.test',
    nama: '',
  });
  assert.equal(state.siap, true);
});
