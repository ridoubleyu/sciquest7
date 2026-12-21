/** Reusable, data-driven mini-game registry. Answer keys are never part of this config. */
import { adventureAssets } from './assets.js';
const iconFor = (type) => adventureAssets.games[type] || adventureAssets.games.science_detective;
export const GAME_TYPES = Object.freeze({
  science_detective: { title: 'Science Detective', icon: iconFor('science_detective'), instruction: 'Amati specimen, buka petunjuk, lalu pilih identitas yang paling tepat.', mode: 'choice', legacy: 'guess_image' },
  true_false_arena: { title: 'True or False Arena', icon: iconFor('true_false_arena'), instruction: 'Baca pernyataan IPA dan tentukan benar atau salah.', mode: 'boolean', legacy: 'true_false' },
  unlock_the_lab: { title: 'Unlock the Lab', icon: iconFor('unlock_the_lab'), instruction: 'Pecahkan setiap pertanyaan untuk membuka kunci laboratorium.', mode: 'choice', legacy: 'multiple_choice' },
  science_sorting: { title: 'Science Sorting Lab', icon: iconFor('science_sorting'), instruction: 'Kelompokkan setiap objek ke kategori yang sesuai. Pilih objek lalu kategorinya.', mode: 'sorting' },
  memory_match: { title: 'Memory Match', icon: iconFor('memory_match'), instruction: 'Temukan pasangan kartu berdasarkan hubungan konsepnya.', mode: 'matching' },
  sequence_mission: { title: 'Sequence Mission', icon: iconFor('sequence_mission'), instruction: 'Susun langkah atau peristiwa ke dalam urutan yang benar.', mode: 'sequence' },
  science_escape_room: { title: 'Science Escape Room', icon: iconFor('science_escape_room'), instruction: 'Selesaikan teka-teki setiap ruang untuk melanjutkan ke stage berikutnya.', mode: 'choice' },
  science_boss_battle: { title: 'Science Boss Battle', icon: iconFor('science_boss_battle'), instruction: 'Jawab setiap ronde untuk mengalahkan penjaga sains.', mode: 'choice' },
  multiple_choice: { title: 'Pilihan Ganda', icon: '✦', instruction: 'Pilih jawaban yang paling tepat.', mode: 'choice' },
  guess_image: { title: 'Tebak Gambar', icon: '🔎', instruction: 'Amati gambar dan pilih jawaban.', mode: 'choice' },
  true_false: { title: 'Benar atau Salah', icon: '⚖️', instruction: 'Tentukan kebenaran pernyataan.', mode: 'boolean' },
});

export const gameDefinition = (type) => GAME_TYPES[type] || GAME_TYPES.multiple_choice;

export function gameAnswerComplete(type, answer) {
  const mode = gameDefinition(type).mode;
  if (mode === 'sorting') return answer && typeof answer === 'object' && !Array.isArray(answer) && Object.keys(answer).length > 0;
  if (mode === 'matching') return answer && typeof answer === 'object' && !Array.isArray(answer) && Object.keys(answer).length > 0;
  if (mode === 'sequence') return Array.isArray(answer) && answer.length > 0;
  return answer !== undefined && answer !== null && String(answer).length > 0;
}
