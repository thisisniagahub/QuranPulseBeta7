/**
 * JAKIM Compliance Verification Module
 * 
 * Modul ini bertanggungjawab untuk membuat semakan integriti (integrity check) 
 * teks Al-Quran dari API berbanding dengan pangkalan data "Rasm Uthmani JAKIM".
 */

// Mock data JSON mewakili pangkalan data JAKIM (Surah Al-Fatihah sebagai contoh)
const jakimRasmUthmaniDb: Record<string, string> = {
  "1:1": "بِسْمِ ٱللَّهِ ٱلرَّحْمَـٰنِ ٱلرَّحِيمِ",
  "1:2": "ٱلْحَمْدُ لِلَّهِ رَبِّ ٱلْعَـٰلَمِينَ",
  "1:3": "ٱلرَّحْمَـٰنِ ٱلرَّحِيمِ",
  "1:4": "مَـٰلِكِ يَوْمِ ٱلدِّينِ",
  "1:5": "إِيَّاكَ نَعْبُدُ وَإِيَّاكَ نَسْتَعِينُ",
  "1:6": "ٱهْدِنَا ٱلصِّرَٰطَ ٱلْمُسْتَقِيمَ",
  "1:7": "صِرَٰطَ ٱلَّذِينَ أَنْعَمْتَ عَلَيْهِمْ غَيْرِ ٱلْمَغْضُوبِ عَلَيْهِمْ وَلَا ٱلضَّآلِّينَ"
};

export interface VerificationResult {
  isVerified: boolean;
  surah: number;
  ayah: number;
  discrepancyMessage?: string;
}

/**
 * Membandingkan teks Al-Quran yang diberikan dengan rekod JAKIM.
 * 
 * @param surah Nombor Surah (1-114)
 * @param ayah Nombor Ayah
 * @param text Teks untuk disemak
 * @returns VerificationResult
 */
export function verifyTeksQuran(surah: number, ayah: number, text: string): VerificationResult {
  const key = `${surah}:${ayah}`;
  const jakimText = jakimRasmUthmaniDb[key];
  
  if (!jakimText) {
    return {
      isVerified: false,
      surah,
      ayah,
      discrepancyMessage: `Tiada rekod rujukan JAKIM untuk Surah ${surah} Ayat ${ayah}.`
    };
  }

  const normalizedInput = text.trim();
  const normalizedJakim = jakimText.trim();

  if (normalizedInput === normalizedJakim) {
    return {
      isVerified: true,
      surah,
      ayah
    };
  } else {
    return {
      isVerified: false,
      surah,
      ayah,
      discrepancyMessage: "Teks tidak sepadan dengan piawaian Rasm Uthmani JAKIM."
    };
  }
}
