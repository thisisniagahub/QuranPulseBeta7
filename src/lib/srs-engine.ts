export interface SRSRecord {
  /** The current streak of successful reviews */
  repetition: number;
  /** The current interval in days before the next review */
  interval: number;
  /** The Easiness Factor (EF), starting at 2.5 */
  easinessFactor: number;
}

export interface SRSResult extends SRSRecord {
  /** The exact date when the ayat should be reviewed next */
  nextReviewDate: Date;
}

/**
 * Creates an initial SRS record for a newly memorized ayat.
 */
export function createInitialSRSRecord(): SRSRecord {
  return {
    repetition: 0,
    interval: 0,
    easinessFactor: 2.5, // Standard SM-2 starting EF
  };
}

/**
 * SuperMemo-2 (SM-2) Algorithm Engine for Spaced Repetition (SRS)
 * Specifically adapted for Quranic memorization.
 *
 * @param quality Score from 1 to 5:
 *   1: Complete blackout / Forgot completely
 *   2: Incorrect response, but remembered the correct one after seeing it
 *   3: Correct response recalled with serious difficulty
 *   4: Correct response after a hesitation
 *   5: Perfect response
 * @param record The current SRS record for the ayat
 * @param currentDate The current date (defaults to now)
 * @returns The updated SRS record including the next review date
 */
export function calculateNextReview(
  quality: number,
  record: SRSRecord,
  currentDate: Date = new Date()
): SRSResult {
  // Clamp quality between 1 and 5 to ensure valid inputs
  const clampedQuality = Math.max(1, Math.min(5, Math.round(quality)));

  let { repetition, interval, easinessFactor } = record;

  // 1. Update Repetition and Interval based on quality
  if (clampedQuality < 3) {
    // If forgotten (score 1 or 2), reset repetition
    repetition = 0;
    interval = 1;
  } else {
    // If remembered, increment repetition and calculate next interval
    repetition += 1;

    if (repetition === 1) {
      interval = 1;
    } else if (repetition === 2) {
      interval = 6;
    } else {
      interval = Math.round(interval * easinessFactor);
    }
  }

  // 2. Update Easiness Factor (EF)
  // Formula: EF = EF + (0.1 - (5 - q) * (0.08 + (5 - q) * 0.02))
  easinessFactor =
    easinessFactor +
    (0.1 - (5 - clampedQuality) * (0.08 + (5 - clampedQuality) * 0.02));

  // Minimum EF is strictly bounded at 1.3 to prevent impossible intervals
  if (easinessFactor < 1.3) {
    easinessFactor = 1.3;
  }

  // 3. Calculate next review date
  const nextReviewDate = new Date(currentDate.getTime());
  nextReviewDate.setDate(nextReviewDate.getDate() + interval);

  return {
    repetition,
    interval,
    easinessFactor,
    nextReviewDate,
  };
}
