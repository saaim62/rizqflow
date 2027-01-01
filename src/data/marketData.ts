import {
  AssetBucket,
  LifeGoal,
  MetalAsset,
  PricePoint,
  PsxStock,
  UserProfile,
  VehicleCandidate,
} from '@/types';
import { computeStreakStats } from '@/lib/engine/streakEngine';

/**
 * Generate 30 daily price points ending on 2027-01-01
 * with an exact active streak leading up to the final day.
 */
function generateStockHistory(
  finalPrice: number,
  targetStreak: number,
  days: number = 30
): PricePoint[] {
  const dates: string[] = [];
  // Must be updated in lockstep with DATA_AS_OF (Forgewarden Gate 2).
  const baseDate = new Date(2027, 0, 1); // 2027-01-01

  for (let i = days - 1; i >= 0; i--) {
    const d = new Date(baseDate);
    d.setDate(d.getDate() - i);
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    dates.push(`${year}-${month}-${day}`);
  }

  const prices: number[] = new Array(days);
  prices[days - 1] = finalPrice;
  const absStreak = Math.abs(targetStreak);
  const step = Math.max(0.2, Number((finalPrice * 0.008).toFixed(2)));

  // Consecutive streak leading to final day
  for (let i = days - 2; i >= days - 1 - absStreak && i >= 0; i--) {
    if (targetStreak > 0) {
      prices[i] = Number((prices[i + 1] - step).toFixed(2));
    } else if (targetStreak < 0) {
      prices[i] = Number((prices[i + 1] + step).toFixed(2));
    } else {
      prices[i] = prices[i + 1];
    }
  }

  // Break streak on the day prior to ensure exact streak count
  const streakStartIndex = days - 1 - absStreak;
  if (streakStartIndex >= 0 && streakStartIndex - 1 >= 0) {
    if (targetStreak > 0) {
      prices[streakStartIndex - 1] = Number((prices[streakStartIndex] + step * 1.5).toFixed(2));
    } else if (targetStreak < 0) {
      prices[streakStartIndex - 1] = Number((prices[streakStartIndex] - step * 1.5).toFixed(2));
    }
  }

  // Preceding days oscillating realistically
  for (let i = streakStartIndex - 2; i >= 0; i--) {
    const osc = (i % 2 === 0 ? 1 : -1) * step * 0.9;
    prices[i] = Number((prices[i + 1] + osc).toFixed(2));
  }

  return dates.map((date, idx) => ({ date, price: prices[idx] }));
}

// ---------------------------------------------------------------------------
// 1. METAL ASSETS (Gold 24K and Silver 24K)
// ---------------------------------------------------------------------------

const goldHistory: PricePoint[] = [
  { date: '2026-11-27', price: 390136 }, // Up 2 (+11,500 today, APSGJA Fri 27 Nov close)
  { date: '2026-11-28', price: 387836 }, // Down 1 (-2,300 today, APSGJA Sat 28 Nov close)
  { date: '2026-11-30', price: 388836 }, // Up 1 (+1,000 today, APSGJA Mon 30 Nov close)
  { date: '2026-12-01', price: 386936 }, // Down 1 (-1,900 today, APSGJA Tue 1 Dec close)
  { date: '2026-12-02', price: 384936 }, // Down 2 (-2,000 today, APSGJA Wed 2 Dec close)
  { date: '2026-12-03', price: 391536 }, // Up 1 (+6,600 today, APSGJA Thu 3 Dec close)
  { date: '2026-12-04', price: 387436 }, // Down 1 (-4,100 today, APSGJA Fri 4 Dec close)
  { date: '2026-12-05', price: 401936 }, // Up 1 (+14,500 today, APSGJA Sat 5 Dec close)
  // No Sarafa rate issued Sun 6 Dec — series is trading-day based.
  { date: '2026-12-07', price: 399336 }, // Down 1 (-2,600 today, APSGJA Mon 7 Dec close)
  { date: '2026-12-08', price: 400536 }, // Up 1 (+1,200 today, APSGJA Tue 8 Dec close)
  { date: '2026-12-09', price: 398436 }, // Down 1 (-2,100 today, APSGJA Wed 9 Dec close)
  { date: '2026-12-10', price: 400636 }, // Up 1 (+2,200 today, APSGJA Thu 10 Dec close)
  { date: '2026-12-11', price: 389136 }, // Down 1 (-11,500 today, APSGJA Fri 11 Dec close)
  { date: '2026-12-12', price: 395536 }, // Up 1 (+6,400 today, APSGJA Sat 12 Dec close)
  // No Sarafa rate issued Sun 13 Dec — series is trading-day based.
  { date: '2026-12-14', price: 390936 }, // Down 1 (-4,600 today, APSGJA Mon 14 Dec close)
  { date: '2026-12-15', price: 392736 }, // Up 1 (+1,800 today, APSGJA Tue 15 Dec close)
  { date: '2026-12-16', price: 390236 }, // Down 1 (-2,500 today, APSGJA Wed 16 Dec close)
  { date: '2026-12-17', price: 390236 }, // Unchanged today, APSGJA Thu 17 Dec close
  { date: '2026-12-18', price: 387336 }, // Down 1 (-2,900 today, APSGJA Fri 18 Dec close)
  { date: '2026-12-19', price: 388236 }, // Up 1 (+900 today, APSGJA Sat 19 Dec close)
  // No Sarafa rate issued Sun 20 Dec — series is trading-day based.
  { date: '2026-12-21', price: 387536 }, // Down 1 (-700 today, APSGJA Mon 21 Dec close)
  { date: '2026-12-22', price: 381636 }, // Down 2 (-5,900 today, APSGJA Tue 22 Dec close)
  { date: '2026-12-23', price: 382736 }, // Up 1 (+1,100 today, APSGJA Wed 23 Dec close)
  { date: '2026-12-24', price: 387136 }, // Up 2 (+4,400 today, APSGJA Thu 24 Dec close)
  // No Sarafa rate issued Fri 25 Dec (Quaid-e-Azam Day public holiday).
  { date: '2026-12-26', price: 386136 }, // Down 1 (-1,000 today, APSGJA Sat 26 Dec close)
  // No Sarafa rate issued Sun 27 Dec — series is trading-day based.
  { date: '2026-12-28', price: 382536 }, // Down 2 (-3,600 today, APSGJA Mon 28 Dec close)
  { date: '2026-12-29', price: 384436 }, // Up 1 (+1,900 today, APSGJA Tue 29 Dec close)
  { date: '2026-12-30', price: 378536 }, // Down 1 (-5,900 today, APSGJA Wed 30 Dec close)
  { date: '2026-12-31', price: 378536 }, // Unchanged today, APSGJA Thu 31 Dec close
  { date: '2027-01-01', price: 380136 }, // Up 1 (+1,600 today, APSGJA Fri 1 Jan close)
];

const silverHistory: PricePoint[] = [
  { date: '2026-11-27', price: 4906 }, // Up 2 (+277 today, APSGJA Fri 27 Nov close)
  { date: '2026-11-28', price: 4851 }, // Down 1 (-55 today, APSGJA Sat 28 Nov close)
  { date: '2026-11-30', price: 4878 }, // Up 1 (+27 today, APSGJA Mon 30 Nov close)
  { date: '2026-12-01', price: 4853 }, // Down 1 (-25 today, APSGJA Tue 1 Dec close)
  { date: '2026-12-02', price: 4838 }, // Down 2 (-15 today, APSGJA Wed 2 Dec close)
  { date: '2026-12-03', price: 5049 }, // Up 1 (+211 today, APSGJA Thu 3 Dec close)
  { date: '2026-12-04', price: 4821 }, // Down 1 (-228 today, APSGJA Fri 4 Dec close)
  { date: '2026-12-05', price: 5108 }, // Up 1 (+287 today, APSGJA Sat 5 Dec close)
  // No Sarafa rate issued Sun 6 Dec — series is trading-day based.
  { date: '2026-12-07', price: 5056 }, // Down 1 (-52 today, APSGJA Mon 7 Dec close)
  { date: '2026-12-08', price: 5056 }, // Unchanged today, APSGJA Tue 8 Dec close
  { date: '2026-12-09', price: 4974 }, // Down 1 (-82 today, APSGJA Wed 9 Dec close)
  { date: '2026-12-10', price: 5016 }, // Up 1 (+42 today, APSGJA Thu 10 Dec close)
  { date: '2026-12-11', price: 4769 }, // Down 1 (-247 today, APSGJA Fri 11 Dec close)
  { date: '2026-12-12', price: 4859 }, // Up 1 (+90 today, APSGJA Sat 12 Dec close)
  // No Sarafa rate issued Sun 13 Dec — series is trading-day based.
  { date: '2026-12-14', price: 4751 }, // Down 1 (-108 today, APSGJA Mon 14 Dec close)
  { date: '2026-12-15', price: 4751 }, // Unchanged today, APSGJA Tue 15 Dec close
  { date: '2026-12-16', price: 4714 }, // Down 1 (-37 today, APSGJA Wed 16 Dec close)
  { date: '2026-12-17', price: 4789 }, // Up 1 (+75 today, APSGJA Thu 17 Dec close)
  { date: '2026-12-18', price: 4728 }, // Down 1 (-61 today, APSGJA Fri 18 Dec close)
  { date: '2026-12-19', price: 4766 }, // Up 1 (+38 today, APSGJA Sat 19 Dec close)
  // No Sarafa rate issued Sun 20 Dec — series is trading-day based.
  { date: '2026-12-21', price: 4756 }, // Down 1 (-10 today, APSGJA Mon 21 Dec close)
  { date: '2026-12-22', price: 4605 }, // Down 2 (-151 today, APSGJA Tue 22 Dec close)
  { date: '2026-12-23', price: 4605 }, // Unchanged today, APSGJA Wed 23 Dec close
  { date: '2026-12-24', price: 4725 }, // Up 1 (+120 today, APSGJA Thu 24 Dec close)
  // No Sarafa rate issued Fri 25 Dec (Quaid-e-Azam Day public holiday).
  { date: '2026-12-26', price: 4752 }, // Up 2 (+27 today, APSGJA Sat 26 Dec close)
  // No Sarafa rate issued Sun 27 Dec — series is trading-day based.
  { date: '2026-12-28', price: 4652 }, // Down 1 (-100 today, APSGJA Mon 28 Dec close)
  { date: '2026-12-29', price: 4755 }, // Up 1 (+103 today, APSGJA Tue 29 Dec close)
  { date: '2026-12-30', price: 4604 }, // Down 1 (-151 today, APSGJA Wed 30 Dec close)
  { date: '2026-12-31', price: 4688 }, // Up 1 (+84 today, APSGJA Thu 31 Dec close)
  { date: '2027-01-01', price: 4702 }, // Up 2 (+14 today, APSGJA Fri 1 Jan close)
];

export const METAL_ASSETS: MetalAsset[] = [
  {
    id: 'gold-24k',
    name: '24K Gold (Tola)',
    unit: 'per tola',
    currentPrice: 380136,
    history: goldHistory,
    streak: computeStreakStats(goldHistory, true),
    insight:
      'Gold rose Rs 1,600 to Rs 380,136 on Jan 1, now -5.4% off its 30-day high of Rs 401,936 on Dec 5.',
  },
  {
    id: 'silver-24k',
    name: '24K Silver (Tola)',
    unit: 'per tola',
    currentPrice: 4702,
    history: silverHistory,
    streak: computeStreakStats(silverHistory, true),
    insight:
      'Silver rose Rs 14 to Rs 4,702/tola on Jan 1.',
  },
];

// ---------------------------------------------------------------------------
// 2. PSX STOCKS (18 Realistic Dividend Stocks)
// ---------------------------------------------------------------------------

// ---------------------------------------------------------------------------
// DATA PROVENANCE — Forgewarden Gate 2 (data-freshness law).
// Every price/yield below is seeded reference data from the sources named
// here, as of DATA_AS_OF. It is NOT a live feed. When you refresh prices,
// update DATA_AS_OF and DATA_SOURCES in the same change.
// ---------------------------------------------------------------------------
export const DATA_AS_OF = 'Fri 1 Jan 2027 (PSX close) · Gold & silver: Fri 1 Jan 2027 (APSGJA) · USD/PKR: Thu 31 Dec 2026 (SBP interbank close Rs 276.05; Fri 1 Jan is a bank holiday, no new close) · Petrol: Rs 308/L, OGRA notification effective Fri 1 Jan 2027 (diesel Rs 309, cut Rs 2; no diesel field in the app) · Grid: Rs 59.05/kWh (Rs 55 benchmark + NEPRA QTA Rs1.19 + FFCA Rs2.86/unit), Dec 2026–Feb 2027 billing';
export const DATA_AS_OF_SHORT = '1 Jan 2027';
export const DATA_SOURCES =
  'PSX data portal (dps.psx.com.pk), danioPSX, smartmoney.pk dividend records, SBP interbank closing rate, OGRA petrol notification (26 Nov 2026, Rs 313/L effective 27 Nov), All Pakistan Sarafa Gems & Jewellers Association · Gold year history: APSGJA via ARY News / Express Tribune / ProPakistani (29 Jan 2026 peak, FY26 closes) and the goldrateshub monthly archive (World Bank mid-month method), retrieved 21 Nov 2026 · Gold & silver Sat 21 Nov 2026 closes (gold Rs 376,336, silver Rs 4,600) per APSGJA via The Nation / ProPakistani / MM News, verified 22 Nov 2026 · PSX Mon 23 Nov 2026 close (KSE-100 177,473.85, +91.28) per Business Recorder / Mettis Global; gold & silver Mon 23 Nov 2026 closes (gold Rs 384,136, silver Rs 4,735) per APSGJA via ARY News / ProPakistani / Aaj, verified 23 Nov 2026 · PSX Tue 24 Nov 2026 close (KSE-100 178,542.28, +1,068.42) per Business Recorder / APP via UrduPoint; gold & silver Tue 24 Nov 2026 closes (gold Rs 385,436, silver Rs 4,687) per APSGJA via Samaa / Bloom Pakistan, verified 24 Nov 2026; USD/PKR SBP M2M revaluation rate Rs 276.47, 24 Nov 2026 · PSX Wed 25 Nov 2026 close (KSE-100 178,121.25, −421.03) per Business Recorder / PSX data portal; all 18 PSX closes rolled from dps.psx.com.pk (LDCP column matched 24 Nov values); USD/PKR SBP M2M revaluation rate Rs 276.46, 25 Nov 2026, per Business Recorder / APP; gold & silver Wed 25 Nov 2026 closes (gold Rs 373,936, −11,500; silver Rs 4,463, −224) per APSGJA via APP/UrduPoint + Daily Pakistan, verified 25 Nov 2026 · petrol Thu 26 Nov 2026 (Rs 314/L, −Rs 4; diesel Rs 348) per OGRA notification 25 Nov 2026 via Express Tribune / Aaj English, verified 25 Nov 2026 · PSX Thu 26 Nov 2026 close (KSE-100 178,060.68, −60.57) per Business Recorder / PSX data portal; all 18 PSX closes rolled from dps.psx.com.pk (LDCP column matched 25 Nov values) and cross-checked against the smartmoney.pk dividends table (prices identical); yields recomputed on TTM cash DPS (MCB DPS 36.00 per #55, not the smartmoney 27.00); USD/PKR SBP interbank close Rs 276.45, 26 Nov 2026, per Business Recorder; gold & silver Thu 26 Nov 2026 closes (gold Rs 378,636, +4,700; silver Rs 4,629, +166) per APSGJA via APP/UrduPoint + Aaj, verified 26 Nov 2026 · petrol Fri 27 Nov 2026 (Rs 313/L, −Re 1; diesel Rs 346) per OGRA notification 26 Nov 2026 via Aaj English / Geo / The News, verified 26 Nov 2026 · PSX Fri 27 Nov 2026 close (KSE-100 177,663.89, −396.79) per Business Recorder / PSX data portal; all 18 PSX closes rolled from dps.psx.com.pk (LDCP column matched 26 Nov values) and cross-checked against the smartmoney.pk dividends table (prices identical); yields recomputed on TTM cash DPS (MCB DPS 36.00 per #55, not the smartmoney 27.00); USD/PKR SBP interbank close Rs 276.42, 27 Nov 2026, per Business Recorder / ProPakistani; gold & silver Fri 27 Nov 2026 closes (gold Rs 390,136, +11,500; silver Rs 4,906, +277) per APSGJA via Business Recorder + Samaa, verified 27 Nov 2026 · petrol Sat 28 Nov 2026 (Rs 312/L, −Re 1; diesel Rs 346 unchanged) per OGRA notification 27 Nov 2026 via Dawn / Business Recorder / Aaj English, verified 27 Nov 2026 · gold & silver Sat 28 Nov 2026 closes (gold Rs 387,836, −2,300; silver Rs 4,851, −55) per APSGJA via APP/UrduPoint + ARY News + Business Recorder, verified 28 Nov 2026 · PSX Mon 30 Nov 2026 close (KSE-100 176,739.16, −924.74, −0.52%) per APP via UrduPoint / pucho.pk / psxexpert; all 18 PSX closes rolled from dps.psx.com.pk (REG price; each page "As of Mon, Nov 30, 3:48 PM"; LDCP matched repo Fri 27 Nov values on the 17 current pages) and cross-checked against the smartmoney.pk dividends table (all 17 listed prices identical; LOTCHEM absent from that table); yields recomputed on TTM cash DPS (MCB DPS 36.00 per #55, not the smartmoney 27.00); USD/PKR SBP interbank close Rs 276.41, 30 Nov 2026 (−Re 0.01), per Business Recorder + investify + searchable.pk (SBP M2M snapshot), verified 30 Nov 2026; gold & silver Mon 30 Nov 2026 closes (gold Rs 388,836, +1,000; silver Rs 4,878, +27; 10g gold Rs 333,364; international gold $3,663/oz) per APSGJA via Aaj English / ProPakistani / ARY News / 24NewsHD, verified 30 Nov 2026; board quotes (Rs 398,500 Karachi board etc.) are NOT the APSGJA close per #56 precedent; LOTCHEM Mon 30 Nov close not yet published on dps.psx.com.pk (page still on Fri 27 Nov session) — held at Fri close Rs 25.21 · petrol Tue 1 Dec 2026 (Rs 310/L, −Rs 2; diesel Rs 341, −Rs 5) per OGRA notification 30 Nov 2026 via Geo News / Dawn / investify (OGRA price publication), verified 1 Dec 2026 · PSX Tue 1 Dec 2026 close (KSE-100 177,581.48, +842.32, +0.48%) per Mettis Global / Business Recorder / pucho.pk; all 17 PSX closes rolled from dps.psx.com.pk (REG price; each page "As of Tue, Dec 1, 3:48 PM"; LDCP matched repo Mon 30 Nov values on all 17 current pages) and cross-checked against the smartmoney.pk dividends table (FFC 578.00, HUBC 210.85, EFERT 218.50, MEBL 549.89, POL 663.97, OGDC 308.39, PPL 219.49, HBL 305.00 — intraday snapshots, within Rs 1 of the closes); yields recomputed on TTM cash DPS (MCB DPS 36.00 per #55, not the smartmoney 27.00); USD/PKR held at the Mon 30 Nov SBP interbank close Rs 276.41: the Tue 1 Dec SBP close had not been published by run time (searchable.pk still shows the 30 Nov M2M snapshot; the investify 276.36 figure is its own daily reading, not the SBP-published close — per the #64 precedent a single aggregator is not acted on), a later run may catch it; gold & silver Tue 1 Dec 2026 closes (gold Rs 386,936, −1,900; silver Rs 4,853, −25; 10g gold Rs 331,735, 10g silver Rs 4,160; international gold $3,644/oz) per APSGJA via APP/UrduPoint + Aaj English + Business Recorder + Samaa, verified 1 Dec 2026; board quotes (Rs 397,000 Karachi bullion etc.) are NOT the APSGJA close per #56 precedent; LOTCHEM Mon 30 Nov AND Tue 1 Dec closes still not published on dps.psx.com.pk (page still on Fri 27 Nov session) — held at Fri close Rs 25.21 · petrol Tue 1 Dec 2026 unchanged at Rs 310/L (OGRA notification 30 Nov, effective 1 Dec); no notification for 2 Dec had appeared by run time (OGRA publishes the next-day sheet late evening, ~22:50–23:30 PKT), a later run may catch it · USD/PKR SBP interbank close Rs 276.40, Tue 1 Dec 2026 (−Re 0.01 vs Mon 30 Nov Rs 276.41), per UrduPoint (Forex Association of Pakistan) + ProPakistani (SBP daily table: 276.4014) + searchable.pk (SBP M2M snapshot, as on 01-Dec-26), verified 1 Dec 2026; the investify 276.36 figure is its own daily reading, not the SBP-published close, per the #64 precedent · petrol Wed 2 Dec 2026 unchanged at Rs 310/L (OGRA notification 1 Dec 2026 via Dawn / Business Recorder / Tribune / Geo, verified 2 Dec 2026) · PSX Wed 2 Dec 2026 close (KSE-100 177,094.88, −486.60, −0.27%) per Business Recorder / Tribune / Mettis Global / pucho.pk; all 17 PSX closes rolled from dps.psx.com.pk (REG price; each page "As of Wed, Dec 2, 2026 3:41–3:49 PM"; LDCP matched repo Tue 1 Dec values on all 17 current pages) and cross-checked against the smartmoney.pk dividends table (all 17 listed prices identical; LOTCHEM absent from that table); yields recomputed on TTM cash DPS (MCB DPS 36.00 per #55, not the smartmoney 27.00); USD/PKR SBP interbank close Rs 276.37, 2 Dec 2026 (−Re 0.03), per Business Recorder + ProPakistani (SBP daily table: 276.3708) + Bloom Pakistan, verified 2 Dec 2026; gold & silver Wed 2 Dec 2026 closes (gold Rs 384,936, −2,000; silver Rs 4,838, −15; 10g gold Rs 330,020, 10g silver Rs 4,147; international gold $3,624/oz) per APSGJA via ARY News / The Nation / Business Recorder / MM News, verified 2 Dec 2026; board quotes (Rs 394,800 Karachi board etc.) are NOT the APSGJA close per #56 precedent; LOTCHEM Mon 30 Nov, Tue 1 Dec AND Wed 2 Dec closes still not published on dps.psx.com.pk (page still on Fri 27 Nov session) — held at Fri close Rs 25.21 · petrol Thu 3 Dec 2026 (Rs 312/L, +Rs 2; diesel Rs 340 unchanged) per OGRA notification 2 Dec 2026 via Dawn / The Pakistan Connect / eklitre.pk (PSO archive), verified 2 Dec 2026 · PSX Thu 3 Dec 2026 close (KSE-100 174,242.79, −2,852.09, −1.61%) per Mettis Global / Dawn / PSX data portal; all 17 PSX closes rolled from dps.psx.com.pk (REG price; each page "As of Thu, Dec 3, 2026 3:40–3:49 PM"; LDCP matched repo Wed 2 Dec values on all 17 current pages) and cross-checked against the smartmoney.pk dividends table (all 17 listed prices identical; LOTCHEM absent from that table); yields recomputed on TTM cash DPS (MCB DPS 36.00 per #55, not the smartmoney 27.00); USD/PKR held at the Wed 2 Dec SBP interbank close Rs 276.37: the Thu 3 Dec SBP close had not been published by run time (searchable.pk still shows the 2 Dec M2M snapshot), a later run may catch it; gold & silver Thu 3 Dec 2026 closes (gold Rs 391,536, +6,600; silver Rs 5,049, +211; 10g gold Rs 335,679, 10g silver Rs 4,328; international gold $3,690/oz, silver $45.71/oz) per APSGJA via Samaa / UrduPoint / PakObserver, verified 3 Dec 2026; board quotes (Rs 397,000 Karachi board etc.) are NOT the APSGJA close per #56 precedent; LOTCHEM Mon 30 Nov, Tue 1 Dec, Wed 2 Dec AND Thu 3 Dec closes still not published on dps.psx.com.pk (page still on Fri 27 Nov session) — held at Fri close Rs 25.21 · USD/PKR SBP M2M revaluation rate Rs 276.3637, Thu 3 Dec 2026 (−Re 0.01 vs Wed 2 Dec Rs 276.3708), per SBP homepage + investify (276.36) + searchable.pk (SBP rate in its gold conversion), verified 3 Dec 2026 · petrol Fri 4 Dec 2026 (Rs 311/L, −Re 1; diesel Rs 342, +Rs 2) per OGRA notification 3 Dec 2026 via Dawn / 24NewsHD, verified 3 Dec 2026 · PSX Fri 4 Dec 2026 close (KSE-100 173,789.30, −453.49, −0.26%) per PSX data portal (dps.psx.com.pk homepage + all 18 company pages, "As of Fri, Dec 4, 2026 4:40–4:50 PM"; LDCP matched repo Thu 3 Dec values on all 17 current pages); the 173,000.68 history-table figure on pucho.pk and the 173,073.39 reading on ksealert (3:41 PM) are intraday/stale readings superseded by the portal post-close value — the afternoon session rallied from the 172,840.65 midday low; all 17 PSX closes rolled from dps.psx.com.pk (REG price) and cross-checked against the smartmoney.pk dividends table (DPS unchanged: FFC 50.00, HUBC 20.00, EFERT 13.25, MEBL 30.50, POL 100.00, OGDC 18.50, PPL 12.00, BIPL 2.75, MTL 21.00, MCB 36.00 per #55, UBL 32.00, HBL 24.00, BAHL 15.00, BAFL 6.00, INDU 200.00, NBP 35.00, KAPCO 3.00, LOTCHEM 6.50); yields recomputed on TTM cash DPS (MCB DPS 36.00 per #55, not the smartmoney 27.00); UBL hit its −10% lower circuit for the second straight session (380.97 → 342.87) on the FinCEN/UAE-branches overhang; USD/PKR SBP M2M revaluation rate Rs 276.3531, Fri 4 Dec 2026 (−Re 0.01 vs Thu 3 Dec Rs 276.3637), per SBP homepage + Mettis Global (276.35) + ProPakistani (SBP daily table: 276.3531), verified 4 Dec 2026; the investify 276.14 figure is its own intraday/Global-FX reading, not the SBP-published close, per the #64 precedent; gold & silver Fri 4 Dec 2026 closes (gold Rs 387,436, −4,100; silver Rs 4,821, −228; 10g gold Rs 332,163, 10g silver Rs 4,133; international gold $3,649/oz, silver $43.43/oz) per APSGJA via Samaa / ARY News / ProPakistani / Aaj / Business Recorder, verified 4 Dec 2026; board/intraday quotes (Rs 400,500 Karachi board etc.) are NOT the APSGJA close per #56 precedent; LOTCHEM Mon 30 Nov, Tue 1 Dec, Wed 2 Dec, Thu 3 Dec AND Fri 4 Dec closes still not published on dps.psx.com.pk (page still on Fri 27 Nov session) — held at Fri close Rs 25.21 · petrol Fri 4 Dec 2026 unchanged at Rs 311/L (OGRA notification 3 Dec, effective 4 Dec — Geo/Dunya note the rates apply only on 4 Dec); no notification for 5 Dec had appeared by run time (OGRA publishes the next-day sheet late evening, ~22:50–23:30 PKT), a later run may catch it · petrol Sat 5 Dec 2026 (Rs 313/L, +Rs 2; diesel Rs 341, −Re 1) per OGRA notification 4 Dec 2026 via Dawn / 24NewsHD, verified 4 Dec 2026 · gold & silver Sat 5 Dec 2026 closes (gold Rs 401,936, +14,500; silver Rs 5,108, +287; 10g gold Rs 344,595, 10g silver Rs 4,379; international gold $3,794/oz, silver $46.30/oz) per APSGJA via Tribune / Samaa / Aaj / UrduPoint / 92 News / MM News / PKRevenue, verified 5 Dec 2026; board/intraday quotes (Rs 403,000–410,000) are NOT the APSGJA close per #56 precedent; PSX/USD/petrol unchanged (Saturday, no trading; OGRA Rs 313/L valid 5–7 Dec) · grid tariff Rs 55 → Rs 56.19/kWh (NEPRA QTA +Rs1.1948/unit for Jul–Sep 2026, approved 6 Dec 2026, Dec 2026–Feb 2027, DISCOs + KE except lifeline/incremental/prepaid) per Business Recorder / ARY News / Arab News / 24NewsHD, verified 7 Dec 2026; the proposed flat Rs3.04/unit forward-looking FCA remains unapproved — not acted on · PSX Mon 7 Dec 2026 close (KSE-100 171,835.65, −1,953.65, −1.12%) per Business Recorder / UrduPoint / pucho.pk; all 17 PSX closes rolled from dps.psx.com.pk (REG price; each page "As of Mon, Dec 7, 2026 3:35–3:49 PM"; LDCP matched repo Fri 4 Dec values on all 17 current pages); yields recomputed on TTM cash DPS (MCB DPS 36.00 per #55, not the smartmoney 27.00); UBL fell a further 4.44% (342.87 → 327.66) on the FinCEN/UAE-branches overhang; OGDC −3.33% and PPL −3.82% on the Reko Diq attack; USD/PKR held at the Fri 4 Dec SBP interbank close Rs 276.35: the Mon 7 Dec SBP close had not been published by run time (searchable.pk still shows the 4 Dec M2M snapshot; the Monday close is published after the market closes), a later run may catch it; gold & silver Mon 7 Dec 2026 closes (gold Rs 399,336, −2,600; silver Rs 5,056, −52; 10g gold Rs 342,366, 10g silver Rs 4,334; international gold $3,768/oz) per APSGJA via APP/UrduPoint + Samaa / Daily Pakistan / ARY News, verified 7 Dec 2026; board/intraday quotes (Rs 408,800–410,250) are NOT the APSGJA close per #56 precedent; LOTCHEM Mon 30 Nov, Tue 1 Dec, Wed 2 Dec, Thu 3 Dec, Fri 4 Dec AND Mon 7 Dec closes still not published on dps.psx.com.pk (page still on Fri 27 Nov session) — held at Fri close Rs 25.21 · petrol Mon 7 Dec 2026 unchanged at Rs 313/L (OGRA notification 4 Dec, effective 5–7 Dec; the next notice lands Monday night ~22:50–23:30 PKT for Tue 8 Dec), a later run may catch it · grid tariff unchanged at Rs 56.19/kWh (NEPRA QTA Dec 2026–Feb 2027); the proposed flat Rs3.04/unit forward-looking FCA was blocked at the 2 Dec NEPRA hearing — no determination issued, no new hearing date — not acted on · petrol Tue 8 Dec 2026 (Rs 315/L, +Rs 2; diesel Rs 341 unchanged) per OGRA notification 7 Dec 2026 via Dawn / Pakhtun Digital, verified 7 Dec 2026 · PSX Tue 8 Dec 2026 close (KSE-100 171,657.91, −177.74, −0.10%) per Business Recorder / The Financial Daily / UrduPoint / PSX data portal; all 17 PSX closes rolled from dps.psx.com.pk (REG price; each page "As of Tue, Dec 8, 2026 3:36–3:49 PM"; LDCP matched repo Mon 7 Dec values on all 17 current pages) and cross-checked against the smartmoney.pk dividends table (all 17 listed prices identical; LOTCHEM absent from that table); yields recomputed on TTM cash DPS (MCB DPS 36.00 per #55, not the smartmoney 27.00); USD/PKR SBP M2M revaluation rate Rs 276.32, Mon 7 Dec 2026 (−Re 0.03 vs Fri 4 Dec Rs 276.35), per 92 News + The Nation (Forex Association of Pakistan) + searchable.pk (SBP M2M snapshot, as on 07-Dec-26), verified 8 Dec 2026; the Tue 8 Dec SBP close had not been published by run time (searchable.pk still shows the 7 Dec M2M snapshot), a later run may catch it; gold & silver Tue 8 Dec 2026 closes (gold Rs 400,536, +1,200; silver Rs 5,056, unchanged; 10g gold Rs 343,395; international gold $3,780/oz) per APSGJA via ProPakistani + Daily Pakistan + Pakhtun Digital, verified 8 Dec 2026; board/intraday quotes (Rs 405,191–408,600) are NOT the APSGJA close per #56 precedent; LOTCHEM Mon 30 Nov, Tue 1 Dec, Wed 2 Dec, Thu 3 Dec, Fri 4 Dec, Mon 7 Dec AND Tue 8 Dec closes still not published on dps.psx.com.pk (page still on Fri 27 Nov session) — held at Fri close Rs 25.21 · petrol Tue 8 Dec 2026 unchanged at Rs 315/L (OGRA notification 7 Dec, effective 8 Dec; no notification for 9 Dec had appeared by run time — OGRA publishes the next-day sheet late evening, ~22:50–23:30 PKT, so a later run may catch it) · grid tariff unchanged at Rs 56.19/kWh (NEPRA QTA Dec 2026–Feb 2027); the proposed flat Rs3.04/unit forward-looking FCA was blocked at the 2 Dec NEPRA hearing — no determination issued, no new hearing date — not acted on · USD/PKR SBP interbank close Rs 276.31, Tue 8 Dec 2026 (−Re 0.01 vs Mon 7 Dec Rs 276.32), per Business Recorder + UrduPoint (Forex Association of Pakistan) + Bloom Pakistan, verified 8 Dec 2026; the SBP M2M snapshot still shows the 7 Dec figure at run time — a later run may align it; the checkprice.pk 276.17 figure is a single aggregator, not acted on, per the #64 precedent · PSX Wed 9 Dec 2026 close (KSE-100 171,934.69, +276.78, +0.16%) per PSX data portal (dps.psx.com.pk homepage, data-close 171934.69, 9 Dec 15:50) + Business Recorder + PKRevenue; the pucho.pk 171,942.82 reading is an intraday/stale figure superseded by the portal post-close value; all 17 PSX closes rolled from dps.psx.com.pk (REG price; each page "As of Wed, Dec 9, 2026 3:35–3:49 PM"; LDCP matched repo Tue 8 Dec values on all 17 current pages) and cross-checked against the smartmoney.pk dividends table (all 17 listed prices identical; LOTCHEM absent from that table); yields recomputed on TTM cash DPS (MCB DPS 36.00 per #55, not the smartmoney 27.00); USD/PKR held at the Tue 8 Dec SBP interbank close Rs 276.31: the Wed 9 Dec SBP close had not been published by run time (searchable.pk still shows the 8 Dec M2M snapshot), a later run may catch it; gold & silver Wed 9 Dec 2026 closes (gold Rs 398,436, −2,100; silver Rs 4,974, −82; 10g gold Rs 341,594, 10g silver Rs 4,264; international gold $3,759/oz, −$21; international silver $44.96/oz, −$0.82) per APSGJA via Samaa + UrduPoint + PKRevenue + Aaj, verified 9 Dec 2026; board/intraday quotes (Rs 404,786–409,000) are NOT the APSGJA close per #56 precedent; LOTCHEM Mon 30 Nov, Tue 1 Dec, Wed 2 Dec, Thu 3 Dec, Fri 4 Dec, Mon 7 Dec, Tue 8 Dec AND Wed 9 Dec closes still not published on dps.psx.com.pk (page still on Fri 27 Nov session) — held at Fri close Rs 25.21 · petrol Wed 9 Dec 2026 unchanged at Rs 315/L (diesel cut Rs 4 to Rs 337) per OGRA notification 8 Dec 2026 via Business Recorder / Daily Update / PakObserver / Thursday Times, verified 9 Dec 2026 · grid tariff unchanged at Rs 56.19/kWh (NEPRA QTA Dec 2026–Feb 2027); the proposed flat Rs3.04/unit forward-looking FCA was blocked at the 2 Dec NEPRA hearing — no determination issued, no new hearing date — not acted on · USD/PKR SBP interbank close Rs 276.30, Wed 9 Dec 2026 (−Re 0.01 vs Tue 8 Dec Rs 276.31), per Business Recorder + UrduPoint (Forex Association of Pakistan) + searchable.pk (SBP M2M snapshot, as on 09-Dec-26), verified 9 Dec 2026; the Finnhub 276.425 / checkprice.pk 276.56 readings are market-mid/aggregator figures, not the SBP-published close, per the #64 precedent · PSX Thu 10 Dec 2026 close (KSE-100 170,560.77, −1,373.92, −0.80%) per PSX data portal (dps.psx.com.pk company pages) + Business Recorder + Mettis Global + PKRevenue; all 17 PSX closes rolled from dps.psx.com.pk (REG price; each page "As of Thu, Dec 10, 2026 3:42–3:49 PM"; LDCP matched repo Wed 9 Dec values on all 17 current pages) and cross-checked against the smartmoney.pk dividends table (DPS unchanged; its price column is an intraday snapshot within ~Rs 2 of the closes; LOTCHEM absent from that table); yields recomputed on TTM cash DPS (MCB DPS 36.00 per #55, not the smartmoney 27.00); USD/PKR SBP interbank close Rs 276.27, Thu 10 Dec 2026 (−Re 0.03 vs Wed 9 Dec Rs 276.30), per Business Recorder + Mettis Global (276.2710 vs 276.3014), verified 10 Dec 2026; the Finnhub 276.425 / searchable.pk 276.25 readings are market-mid/aggregator figures, not the SBP-published close, per the #64 precedent; gold & silver Thu 10 Dec 2026 closes (gold Rs 400,636, +2,200; silver Rs 5,016, +42; 10g gold Rs 343,480, 10g silver Rs 4,300; international gold $3,781/oz, +$22) per APSGJA via Dunya News + The Nation (UrduPoint/APP wire) + Mettis Global + Daily Pakistan, verified 10 Dec 2026; board/intraday quotes are NOT the APSGJA close per #56 precedent; LOTCHEM Mon 30 Nov, Tue 1 Dec, Wed 2 Dec, Thu 3 Dec, Fri 4 Dec, Mon 7 Dec, Tue 8 Dec, Wed 9 Dec AND Thu 10 Dec closes still not published on dps.psx.com.pk (page still on Fri 27 Nov session) — held at Fri close Rs 25.21 · petrol Thu 10 Dec 2026 unchanged at Rs 315/L (diesel cut Rs 2 to Rs 335) per OGRA notification 9 Dec 2026 via Business Recorder / Dunya / HamariWeb, verified 10 Dec 2026 · grid tariff unchanged at Rs 56.19/kWh (NEPRA QTA Dec 2026–Feb 2027); Thursday is not a NEPRA-check day · PSX Fri 11 Dec 2026 close (KSE-100 170,407.69, −153.08, −0.09%) per PSX data portal (dps.psx.com.pk company pages) + Business Recorder + Mettis Global; all 17 PSX closes rolled from dps.psx.com.pk (REG price; each page "As of Fri, Dec 11, 2026 4:35–4:49 PM"; LDCP matched repo Thu 10 Dec values on all 17 current pages); yields recomputed on TTM cash DPS (MCB DPS 36.00 per #55, not the smartmoney 27.00); UBL fell a further 3.07% (304.33 → 294.99), an 8th straight down session on the FinCEN/UAE-branches overhang; USD/PKR SBP interbank close Rs 276.26, Fri 11 Dec 2026 (−Re 0.01 vs Thu 10 Dec Rs 276.27), per Business Recorder, verified 11 Dec 2026; gold & silver Fri 11 Dec 2026 closes (gold Rs 389,136, −11,500; silver Rs 4,769, −247; 10g gold Rs 333,621, 10g silver Rs 4,088; international gold $3,666/oz, −$115; international silver $42.91/oz, −$2.47) per APSGJA via ARY News + Dunya News + ProPakistani + Samaa + Mettis Global, verified 11 Dec 2026; board/intraday quotes are NOT the APSGJA close per #56 precedent; LOTCHEM Mon 30 Nov, Tue 1 Dec, Wed 2 Dec, Thu 3 Dec, Fri 4 Dec, Mon 7 Dec, Tue 8 Dec, Wed 9 Dec, Thu 10 Dec AND Fri 11 Dec closes still not published on dps.psx.com.pk (page still on Fri 27 Nov session) — held at Fri close Rs 25.21 · petrol Fri 11 Dec 2026 unchanged at Rs 315/L (diesel cut Rs 3 to Rs 332) per OGRA notification 10 Dec 2026 via Business Recorder, verified 11 Dec 2026 · grid tariff unchanged at Rs 56.19/kWh (NEPRA QTA Dec 2026–Feb 2027); Friday is not a NEPRA-check day · petrol Sat 12 Dec 2026 Rs 313/L (−Rs 2; diesel cut Rs 4 to Rs 328) per OGRA notification 11 Dec 2026 via Dawn / Dunya News, verified 11 Dec 2026, applicable until Mon 14 Dec · gold & silver Sat 12 Dec 2026 closes (gold Rs 395,536, +6,400; silver Rs 4,859, +90; 10g gold Rs 339,108, 10g silver Rs 4,165; international gold $3,730/oz, +$64) per APSGJA via Samaa + Aaj English + Dunya News + Business Recorder + Bloom Pakistan, verified 12 Dec 2026; board/intraday quotes are NOT the APSGJA close per #56 precedent; PSX/USD/petrol unchanged (Saturday, no trading; USD/PKR held at Fri 11 Dec SBP interbank close Rs 276.26; OGRA petrol Rs 313/L valid 12–14 Dec) · grid tariff Rs 56.19 → Rs 59.05/kWh (NEPRA forward-looking fuel charges adjustment FFCA +Rs2.86/unit, notified 8 Dec 2026 as S.R.O. 2353(I)/2026, charged on Dec 2026–Feb 2027 bills, on top of the QTA Rs1.1948/unit — total additional ~Rs4.06/unit over base tariff) per Dawn / Business Recorder / Express Tribune, verified 14 Dec 2026 (Monday electricity check); petrol unchanged at Rs 313/L (OGRA notification 11 Dec, effective 12–14 Dec, per Dawn / Dunya News); solar legacy net-metering Rs 26 and 2026 net-billing Rs 11 stand (no reported official change) · PSX Mon 14 Dec 2026 close (KSE-100 170,202.88, −204.81, −0.12%) per PSX data portal (dps.psx.com.pk FFC company page header, Mon Dec 14 3:49 PM) + Business Recorder + Mettis Global; all 17 PSX closes from the smartmoney.pk dividends table (crawled after the close) and spot-verified identical against dps.psx.com.pk (FFC 577.71, LDCP matched repo Fri 11 Dec value), psxterminal (HUBC 210.63, EFERT 219.50), danioPSX (MEBL 540.13) and ksealert (POL 668.03, 3:49 PM quote); yields recomputed on TTM cash DPS (MCB DPS 36.00 per #55, not the smartmoney 27.00); UBL fell a further 1.75% (294.99 → 289.83), a 9th straight down session on the FinCEN/UAE-branches overhang; OGDC −2.02% (290.69 → 284.81) led the index lower; USD/PKR SBP interbank close Rs 276.25, Mon 14 Dec 2026 (−Re 0.01 vs Fri 11 Dec Rs 276.26; SBP M2M 276.2542), per Business Recorder + ProPakistani (SBP daily table), verified 14 Dec 2026; gold & silver Mon 14 Dec 2026 closes (gold Rs 390,936, −4,600; silver Rs 4,751, −108; 10g gold Rs 335,164, 10g silver Rs 4,073; international gold $3,684/oz, −$46; international silver $42.73/oz) per APSGJA via Samaa + The Nation + Daily Pakistan + PakObserver, verified 14 Dec 2026; board/intraday quotes (Rs 403,600–406,200 Karachi/Rawalpindi board) are NOT the APSGJA close per #56 precedent; LOTCHEM still absent from the smartmoney.pk dividends table — held at Fri 27 Nov close Rs 25.21 · petrol Mon 14 Dec 2026 unchanged at Rs 313/L (OGRA notification 11 Dec, effective 12–14 Dec, per Dawn / Dunya News); no notification for 15 Dec had appeared by run time (OGRA publishes the next-day sheet late evening), a later run may catch it · grid tariff unchanged at Rs 59.05/kWh (Monday electricity check already applied 14 Dec, NOTES #88: NEPRA QTA Rs1.1948 + FFCA Rs2.86/unit, Dec 2026–Feb 2027); solar legacy net-metering Rs 26 and 2026 net-billing Rs 11 stand (no reported official change) · petrol Tue 15 Dec 2026 (Rs 311/L, −Rs 2; diesel Rs 323, −Rs 5) per OGRA notification Mon 14 Dec 2026 via Dawn + Aaj English + ARY News, verified 14 Dec 2026 · PSX Tue 15 Dec 2026 close (KSE-100 170,163.52, −39.36, −0.02%) per Business Recorder + Mettis Global; all 17 PSX closes from the aistockguru.pk PSX table crawled after the close (each % change reconciles exactly against the repo Mon 14 Dec close; HUBC 209.96 spot-verified identical on NAFA, 15 Dec 3:49 PM); yields recomputed on TTM cash DPS (MCB DPS 36.00 per #55, not the smartmoney 27.00); UBL rose 0.52% (289.83 → 291.34), ending its 9-session losing streak on the FinCEN/UAE-branches overhang; USD/PKR SBP interbank close Rs 276.22, Tue 15 Dec 2026 (−Re 0.03 vs Mon 14 Dec Rs 276.25), per Business Recorder via Bloom Pakistan, verified 15 Dec 2026; gold & silver Tue 15 Dec 2026 closes (gold Rs 392,736, +1,800; silver Rs 4,751, unchanged; 10g gold Rs 336,707; international gold $3,702/oz) per APSGJA via ProPakistani + Dunya News + PakObserver, verified 15 Dec 2026; board/intraday quotes are NOT the APSGJA close per #56 precedent; LOTCHEM still carried at Rs 25.21 (Fri 27 Nov close held — no newer published close) · petrol Tue 15 Dec 2026 unchanged at Rs 311/L (OGRA notification 14 Dec, effective 15 Dec, per Dunya News); no notification for 16 Dec had appeared by run time (OGRA publishes the next-day sheet late evening), a later run may catch it · grid tariff unchanged at Rs 59.05/kWh (NEPRA QTA Rs1.1948 + FFCA Rs2.86/unit, Dec 2026–Feb 2027); Tuesday is not a NEPRA-check day · PSX Wed 16 Dec 2026 close (KSE-100 169,811.19, −352.34, −0.21%) per Business Recorder + Investify; all 17 PSX closes from the smartmoney.pk dividends table crawled after the close (FFC 578.81 spot-verified identical on NAFA, 16 Dec 3:49 PM, LDCP matched repo Tue 15 Dec value; UBL 303.50 and EFERT 222.90 identical on ksealert); yields recomputed on TTM cash DPS (MCB DPS 36.00 per #55, not the smartmoney 27.00); UBL rose 4.17% (291.34 → 303.50), a second straight up session after its 9-session losing streak on the FinCEN/UAE-branches overhang; USD/PKR SBP interbank close Rs 276.21, Wed 16 Dec 2026 (−Re 0.01 vs Tue 15 Dec Rs 276.22; SBP M2M 276.2131), per Business Recorder reporting + SBP mark-to-market table, verified 16 Dec 2026; gold & silver Wed 16 Dec 2026 closes (gold Rs 390,236, −2,500; silver Rs 4,714, −37; 10g gold Rs 334,564, 10g silver Rs 4,041; international gold $3,677/oz, −$25; international silver $42.36/oz, −$0.37) per APSGJA via Samaa + UrduPoint/APP + Mettis Global, verified 16 Dec 2026; board/intraday quotes are NOT the APSGJA close per #56 precedent; LOTCHEM still carried at Rs 25.21 (Fri 27 Nov close held — no newer published close) · petrol Wed 16 Dec 2026 unchanged at Rs 311/L (diesel cut Rs 4 to Rs 319) per OGRA notification 15 Dec 2026 via Dawn + Geo News + Express Tribune, verified 16 Dec 2026; no notification for 17 Dec had appeared by run time (OGRA publishes the next-day sheet late evening), a later run may catch it · grid tariff unchanged at Rs 59.05/kWh (NEPRA QTA Rs1.1948 + FFCA Rs2.86/unit, Dec 2026–Feb 2027); Wednesday is not a NEPRA-check day · petrol Thu 17 Dec 2026 (Rs 306/L, −Rs 5; diesel Rs 315, −Rs 4) per OGRA notification Wed 16 Dec 2026 via Dawn + Geo News + Aaj English + Business Recorder + Express Tribune, verified 16 Dec 2026 · PSX Thu 17 Dec 2026 close (KSE-100 168,899.44, −911.74, −0.54%) per Business Recorder + Mettis Global; all 17 PSX closes from the smartmoney.pk dividends table crawled after the close and cross-checked identical against the aistockguru.pk PSX table (FFC 577.47, UBL 301.73, MCB 385.32, HBL 287.30, MEBL 540.29, HUBC 208.09, KAPCO 26.78, POL 670.15); yields recomputed on TTM cash DPS (MCB DPS 36.00 per #55, not the smartmoney 27.00); USD/PKR SBP interbank close Rs 276.20, Thu 17 Dec 2026 (−Re 0.01 vs Wed 16 Dec Rs 276.21), per Business Recorder, verified 17 Dec 2026; gold & silver Thu 17 Dec 2026 closes (gold Rs 390,236, unchanged; silver Rs 4,789, +75; 10g gold Rs 334,564, 10g silver Rs 4,105) per APSGJA via MM News + UrduPoint/APP + Mettis Global, verified 17 Dec 2026; board/intraday quotes are NOT the APSGJA close per #56 precedent; LOTCHEM still carried at Rs 25.21 (Fri 27 Nov close held — no newer published close in the dividends table) · petrol Thu 17 Dec 2026 unchanged at Rs 306/L (diesel Rs 315) per OGRA notification 16 Dec 2026 via Business Recorder + Geo News + The Nation, verified 17 Dec 2026; no notification for 18 Dec had appeared by run time (OGRA publishes the next-day sheet late evening), a later run may catch it · grid tariff unchanged at Rs 59.05/kWh (NEPRA QTA Rs1.1948 + FFCA Rs2.86/unit, Dec 2026–Feb 2027); Thursday is not a NEPRA-check day · petrol Fri 18 Dec 2026 (Rs 301/L, −Rs 5; diesel Rs 314, −Re 1) per OGRA notification Thu 17 Dec 2026 via Dunya News + Aaj English + Express Tribune, verified 17 Dec 2026 · PSX Fri 18 Dec 2026 close (KSE-100 169,085.76, +186.32, +0.11%) per Business Recorder + Mettis Global; all 17 PSX closes from the smartmoney.pk dividends table crawled after the close and cross-checked identical against the aistockguru.pk PSX table (FFC 577.02, UBL 302.27, MCB 383.57, HBL 288.52, MEBL 539.21, HUBC 208.05, KAPCO 26.59, POL 672.36); yields recomputed on TTM cash DPS (MCB DPS 36.00 per #55, not the smartmoney 27.00); USD/PKR SBP interbank close Rs 276.17, Fri 18 Dec 2026 (−Re 0.03 vs Thu 17 Dec Rs 276.20; 276.1709), per Mettis Global + Bloom Pakistan, verified 18 Dec 2026; gold & silver Fri 18 Dec 2026 closes (gold Rs 387,336, −2,900; silver Rs 4,728, −61; 10g gold Rs 332,078, 10g silver Rs 4,053; international gold $3,648/oz, −$29) per APSGJA via Business Recorder + Mettis Global + PKRevenue, verified 18 Dec 2026; board/intraday quotes are NOT the APSGJA close per #56 precedent; LOTCHEM still carried at Rs 25.21 (Fri 27 Nov close held — no newer published close in the dividends table) · petrol Fri 18 Dec 2026 unchanged at Rs 301/L (diesel Rs 314) per OGRA notification 17 Dec 2026 via Business Recorder + Dunya News + Aaj English, verified 18 Dec 2026 · gold & silver Sat 19 Dec 2026 closes (gold Rs 388,236, +900; silver Rs 4,766, +38) per APSGJA via Business Recorder + PakObserver + Bloom Pakistan, verified 19 Dec 2026; PSX and interbank closed Saturday, so KSE-100 169,085.76 and USD/PKR 276.17 stand at the Fri 18 Dec closes · petrol Sat 19 Dec 2026 unchanged at Rs 301/L (diesel Rs 314) per OGRA notification 18 Dec 2026 via Aaj English + 24 News, applicable 19–21 Dec, verified 19 Dec 2026 · grid tariff unchanged at Rs 59.05/kWh (NEPRA QTA Rs1.1948 + FFCA Rs2.86/unit, Dec 2026–Feb 2027); Saturday is not a NEPRA-check day · PSX Mon 21 Dec 2026 close (KSE-100 167,273.37, −1,812.39, −1.07%) per Business Recorder + Mettis Global, verified 21 Dec 2026; all 17 PSX closes from the aistockguru.pk PSX table crawled after the close (each % change reconciles against the repo Fri 18 Dec close; FFC 576.54 spot-verified identical on dps.psx.com.pk, MCB 382.95 / BAHL 162.60 / BAFL 58.46 identical on ksealert); yields recomputed on TTM cash DPS (MCB DPS 36.00 per #55, not the smartmoney 27.00); USD/PKR SBP interbank close Rs 276.16, Mon 21 Dec 2026 (−Re 0.01 vs Fri 18 Dec Rs 276.17; 276.1626), per Business Recorder + Mettis Global, verified 21 Dec 2026; gold & silver Mon 21 Dec 2026 closes (gold Rs 387,536, −700; silver Rs 4,756, −10; 10g gold Rs 332,249, 10g silver Rs 4,077) per APSGJA via Mettis Global + Aaj English + APP/UrduPoint, verified 21 Dec 2026; board/intraday quotes are NOT the APSGJA close per #56 precedent; LOTCHEM still carried at Rs 25.21 (Fri 27 Nov close held) · petrol Mon 21 Dec 2026 unchanged at Rs 301/L (diesel Rs 314), last day of the OGRA 19–21 Dec hold per Dunya News + PakObserver, verified 21 Dec 2026 · grid tariff re-verified Mon 21 Dec 2026 unchanged at Rs 59.05/kWh (NEPRA QTA Rs1.1948 + FFCA Rs2.86/unit, Dec 2026–Feb 2027, per Dawn NEPRA reporting); legacy net-metering Rs 26 and 2026 net-billing Rs 11 stand, no official change reported · Tue 22 Dec 2026: KSE-100 closed at 167,507.72 (+234.35, +0.14%) per Business Recorder and Mettis Global (psx.org.pk/KseAlert); the 17 PSX stock closes are from KseAlert price-history pages crawled after the close (the 21 Dec close on each page reconciles with the prior value), yields recomputed on TTM cash DPS (MCB DPS 36.00 per #55, not the smartmoney 27.00); LOTCHEM still carried at Rs 25.21 (Fri 27 Nov close held); USD/PKR SBP interbank close Rs 276.15 (−Re 0.01 vs Mon 21 Dec Rs 276.16; 276.1514 vs 276.1626) per Business Recorder and Mettis Global; gold & silver Tue 22 Dec 2026 closes (gold Rs 381,636, −5,900; silver Rs 4,605, −151; 10g gold Rs 327,191, 10g silver Rs 3,948) per APSGJA via Samaa, UrduPoint/APP, Mettis Global, ProPakistani, Aaj English and Business Recorder; board/intraday quotes are NOT the APSGJA close per #56 precedent · petrol Tue 22 Dec 2026 unchanged at Rs 301/L (diesel cut Re 1 to Rs 313) per OGRA notification Mon 21 Dec 2026 via Business Recorder and The Nation · grid tariff unchanged at Rs 59.05/kWh (NEPRA QTA Rs1.1948 + FFCA Rs2.86/unit, Dec 2026–Feb 2027); Tuesday is not a NEPRA-check day · petrol Wed 23 Dec 2026 Rs 302/L (diesel unchanged Rs 313) per OGRA notification Tue 22 Dec 2026 via Dawn and Aaj English · PSX Wed 23 Dec 2026 close (KSE-100 167,471.17, −36.55) per Business Recorder + Mettis Global via psx.org.pk; 17 PSX closes from danioPSX market table (PSX Data Portal screener, 23 Dec 5:05 PM, % changes reconcile vs 22 Dec repo values) + KseAlert/psx.org.pk for BIPL/KAPCO; LOTCHEM held at Fri 27 Nov close Rs 25.21 (no newer trade) · gold & silver Wed 23 Dec 2026 closes (gold Rs 382,736, +1,100, 10g Rs 328,134; silver Rs 4,605 unchanged, 10g Rs 3,948) per APSGJA via Business Recorder, UrduPoint/APP, 24NewsHD and Daily Pakistan; board/intraday quotes are NOT the APSGJA close per #56 precedent · USD/PKR held at Tue 22 Dec 2026 SBP interbank close Rs 276.15 (Wed 23 Dec close not yet published at refresh time; aggregator figures are not the SBP close per #64 precedent) · petrol Wed 23 Dec 2026 Rs 302/L unchanged from the 22 Dec OGRA notification (diesel Rs 313) via Dawn/Aaj/Business Recorder · grid tariff unchanged at Rs 59.05/kWh (NEPRA QTA Rs1.1948 + FFCA Rs2.86/unit, Dec 2026–Feb 2027); Wednesday is not a NEPRA-check day · petrol Thu 24 Dec 2026 Rs 303/L (diesel Rs 314) per OGRA notification Wed 23 Dec 2026 via ARY News, Dunya News, Express Tribune and Business Recorder · PSX Thu 24 Dec 2026 close (KSE-100 167,226.65, −244.52) per Business Recorder / Mettis Global; 15 library closes from danioPSX market table (PSX Data Portal screener, 24 Dec 4:35 PM), BIPL 23.83 unchanged per KseAlert, KAPCO 25.83 per KseAlert, LOTCHEM 25.21 held (27 Nov close, no newer trade); gold & silver Thu 24 Dec 2026 closes (gold Rs 387,136, silver Rs 4,725) per APSGJA via Business Recorder / Aaj / ProPakistani; USD/PKR SBP interbank close Rs 276.11, 24 Dec 2026 per Business Recorder / Bloom Pakistan; petrol Rs 303/L unchanged (OGRA notification 23 Dec, effective 24 Dec, per Dawn / Business Recorder) · petrol Fri 25 Dec 2026 Rs 305/L (diesel Rs 314 unchanged, effective through Mon 28 Dec) per OGRA notification Thu 24 Dec 2026 via Dawn, Aaj English and Business Recorder · gold & silver Sat 26 Dec 2026 closes (gold Rs 386,136, -1,000, 10g Rs 331,049; silver Rs 4,752, +27, 10g Rs 4,074) per APSGJA via Business Recorder, ARY News, Dunya News and UrduPoint/APP; no Sarafa rate Fri 25 Dec (Quaid-e-Azam Day holiday); PSX KSE-100 167,226.65 and USD/PKR 276.11 stand at Thu 24 Dec closes (Saturday, no trading); petrol Rs 305/L unchanged (OGRA notification 24 Dec, effective 25-28 Dec) · PSX Mon 28 Dec 2026 close (KSE-100 166,739.28, −487.37) per PSX data portal (dps.psx.com.pk, 28 Dec 3:50 PM) / Mettis Global; 17 library closes from danioPSX index tables (PSX Data Portal, market closed 28 Dec; each % change reconciles against the repo Thu 24 Dec close), BAHL 163.82 / BIPL 23.53 / KAPCO 25.85 per KseAlert/SuperX, INDU 1,796.53 per NAFA (28 Dec 3:45 PM), LOTCHEM 25.21 held (Fri 27 Nov close, no newer trade); yields recomputed on TTM cash DPS (MCB DPS 36.00 per #55); gold & silver Mon 28 Dec 2026 closes (gold Rs 382,536, −3,600, 10g Rs 327,962; silver Rs 4,652, −100, 10g Rs 3,988) per APSGJA via Business Recorder, ProPakistani, Dunya News and Mettis Global; USD/PKR SBP interbank close Rs 276.10, 28 Dec 2026 per Business Recorder; petrol Rs 305/L unchanged (OGRA notification 24 Dec, effective 25-28 Dec; next revision due evening of 28 Dec); grid tariff unchanged at Rs 59.05/kWh (NEPRA QTA Rs1.1948 + FFCA Rs2.86/unit, Dec 2026–Feb 2027), legacy net-metering Rs 26 and 2026 net-billing Rs 11 stand (Monday NEPRA check, no official change) · PSX Tue 29 Dec 2026 close (KSE-100 167,051.29, +312.01, +0.19%) per PSX data portal (dps.psx.com.pk KSE-100 constituents, LDCP column matched repo Mon 28 Dec closes) / Business Recorder / ARY News; intraday prints near 167,506-167,581 were midday readings superseded by the close; 16 library closes from the dps.psx.com.pk KSE-100 constituents table and BIPL 23.53 unchanged from its dps.psx.com.pk company page (29 Dec 3:49 PM), LOTCHEM 25.21 held (Fri 27 Nov close, no newer trade); yields recomputed on TTM cash DPS (MCB DPS 36.00 per #55); gold & silver Tue 29 Dec 2026 closes (gold Rs 384,436, +1,900, 10g Rs 329,591; silver Rs 4,755, +103, 10g Rs 4,076) per APSGJA via UrduPoint/APP, Samaa, Mettis Global and MM News; board/intraday quotes are NOT the APSGJA close per #56 precedent; USD/PKR SBP interbank close Rs 276.07, 29 Dec 2026 (276.0732) per Business Recorder / Mettis Global; petrol Rs 305/L unchanged (OGRA notification 28 Dec, effective Tue 29 Dec, diesel Rs 314) per Dawn / Dunya News / Business Recorder; grid tariff unchanged at Rs 59.05/kWh (NEPRA QTA Rs1.1948 + FFCA Rs2.86/unit, Dec 2026–Feb 2027); Tuesday is not a NEPRA-check day · petrol Wed 30 Dec 2026 (Rs 306/L, +Re 1; diesel Rs 313, −Re 1) per OGRA notification 29 Dec 2026 via Dawn / Aaj English / Express Tribune, verified 29 Dec 2026 · PSX Wed 30 Dec 2026 close (KSE-100 167,060.83, +9.54, +0.01%) per PSX data portal (dps.psx.com.pk) / Business Recorder / Mettis Global (some prints round the close to 167,060.84, +9.55); 16 library closes from the dps.psx.com.pk KSE-100 constituents table (LDCP column matched repo Tue 29 Dec closes on every row), BIPL 23.57 per NAFA / KseAlert price history (30 Dec), LOTCHEM 25.21 held (Fri 27 Nov close, no newer accepted trade); yields recomputed on TTM cash DPS (MCB DPS 36.00 per #55); gold & silver Wed 30 Dec 2026 closes (gold Rs 378,536, −5,900, 10g Rs 324,533; silver Rs 4,604, −151, 10g Rs 3,947) per APSGJA via UrduPoint/APP and MM News; board/intraday quotes are NOT the APSGJA close per #56 precedent; USD/PKR SBP interbank close Rs 276.06, 30 Dec 2026, per Business Recorder / Bloom Pakistan; petrol Rs 306/L unchanged (OGRA notification 29 Dec, effective Wed 30 Dec, diesel Rs 313) per Dawn / Express Tribune / Business Recorder; grid tariff unchanged at Rs 59.05/kWh (NEPRA QTA Rs1.1948 + FFCA Rs2.86/unit, Dec 2026–Feb 2027); Wednesday is not a NEPRA-check day · PSX Thu 31 Dec 2026 close (KSE-100 168,254.74, +1,193.91, +0.71%) per PSX data portal (dps.psx.com.pk) / Business Recorder / Mettis Global; 16 library closes from the dps.psx.com.pk KSE-100 constituents table (LDCP column matched repo Wed 30 Dec closes on every row), BIPL 23.84 per dps.psx.com.pk company page (31 Dec 3:47 PM) + KseAlert price history + NAFA, LOTCHEM 25.21 held (Fri 27 Nov close, no newer accepted trade); yields recomputed on TTM cash DPS (MCB DPS 36.00 per #55, MEBL DPS 30.50); gold & silver Thu 31 Dec 2026 closes (gold Rs 378,536 unchanged, 10g Rs 324,533; silver Rs 4,688, +84, 10g Rs 4,019) per APSGJA via UrduPoint/APP and Mettis Global; board/intraday quotes are NOT the APSGJA close per #56 precedent; USD/PKR held at SBP interbank close Rs 276.06, 30 Dec 2026, per Business Recorder / Bloom Pakistan (Thu 31 Dec SBP close not published in named sources at refresh time; aggregator intraday figures are not the SBP close per #64 precedent); petrol Rs 306/L unchanged (OGRA notification 30 Dec, effective Thu 31 Dec, diesel Rs 311) per Dawn / Business Recorder; grid tariff unchanged at Rs 59.05/kWh (NEPRA QTA Rs1.1948 + FFCA Rs2.86/unit, Dec 2026–Feb 2027); Thursday is not a NEPRA-check day · petrol Fri 1 Jan 2027 (Rs 308/L, +Rs 2; diesel Rs 309, cut Rs 2) per OGRA notification via Dawn / Startup Pakistan, verified 1 Jan 2027 · PSX Fri 1 Jan 2027 close (KSE-100 168,812.93, +558.18, +0.33%) per PSX data portal / Business Recorder (PSX traded on the 1 Jan bank holiday; settlement merged to Mon 4 Jan); 16 PSX closes from dps.psx.com.pk KSE-100 constituents (LDCP column matched 31 Dec repo closes), BIPL Rs 23.95 per KseAlert price history, LOTCHEM Rs 25.21 held (27 Nov close, no newer accepted trade); yields recomputed on TTM cash DPS (MCB DPS 36.00 per #55, MEBL DPS 30.50); gold & silver Fri 1 Jan 2027 closes (gold Rs 380,136, +1,600; silver Rs 4,702, +14) per APSGJA via ProPakistani / UrduPoint-APP / Dunya, identical; USD/PKR SBP interbank close Rs 276.05, Thu 31 Dec 2026, per Business Recorder / APP reporting (1 Jan bank holiday, no new close); petrol Rs 308/L unchanged per OGRA notification via Dawn; grid tariff unchanged at Rs 59.05/kWh (Friday is not a NEPRA-check day)';

export const MARKET_SNAPSHOT = {
  kse100Index: 168812.93,
  kse100ChangePts: 558.18,
  kse100ChangePct: 0.33,
  usdPkrInterbank: 276.05,
  petrolPerLitre: 308, // OGRA daily pricing, effective 1 Jan 2027
  goldPerTolaPkr: 380136,
  silverPerTolaPkr: 4702,
};

// ---------------------------------------------------------------------------
// GOLD — FULL-YEAR HISTORY, 24K per tola (Nov 2025 → Nov 2026)
// ---------------------------------------------------------------------------
// Why this exists (owner catch, 21 Nov 2026 — NOTES #22): the 30-day daily
// series was silently being read as an all-time window — the gold card
// labelled its 30-day maximum (Rs 435,636, 5 Nov 2026) the "All-Time
// Peak". The real peak is Rs 572,862 on 29 Jan 2026, reported by ARY News,
// Express Tribune and ProPakistani (APSGJA rates) as the highest gold rate
// in Pakistan's history; it crashed Rs 35,500 the very next day.
// Monthly points are monthly AVERAGE rates (goldrateshub archive, World
// Bank mid-month method); the 29 Jan 2026 point and the final point are
// actual APSGJA / Sarafa daily closes. The final point matches the daily
// series so the two windows agree where they overlap.
export const GOLD_YEAR_HISTORY: PricePoint[] = [
  { date: '2025-11-15', price: 431655 }, // Nov 2025 monthly average
  { date: '2025-12-15', price: 452254 }, // Dec 2025 monthly average
  { date: '2026-01-15', price: 499192 }, // Jan 2026 monthly average
  { date: '2026-01-29', price: 572862 }, // ALL-TIME PEAK — APSGJA daily close
  { date: '2026-02-15', price: 526080 }, // Feb 2026 monthly average
  { date: '2026-03-15', price: 508724 }, // Mar 2026 monthly average
  { date: '2026-04-15', price: 494053 }, // Apr 2026 monthly average
  { date: '2026-05-15', price: 481291 }, // May 2026 monthly average
  { date: '2026-06-15', price: 441195 }, // Jun 2026 monthly average
  { date: '2026-07-15', price: 423483 }, // Jul 2026 monthly average
  { date: '2026-08-15', price: 459225 }, // Aug 2026 monthly average
  { date: '2026-09-15', price: 449235 }, // Sep 2026 monthly average
  { date: '2026-10-15', price: 426436 }, // Oct 2026 monthly average
  { date: '2027-01-01', price: 380136 }, // Latest Sarafa close (= daily series)
];

interface StockRawConfig {
  ticker: string;
  name: string;
  sector: string;
  price: number;
  dividendYieldPct: number;
  payoutMonths: number[];
  isShariah: boolean;
  grade: 'A' | 'B' | 'C';
  gradeReason: string;
  trapWarning?: string;
  beginnerSummary: string;
  targetStreak: number;
}

const STOCK_CONFIGS: StockRawConfig[] = [
  // Shariah Grade A (9 stocks)
  {
    ticker: 'FFC',
    name: 'Fauji Fertilizer Company',
    sector: 'Fertilizer',
    price: 581.35,
    dividendYieldPct: 8.6,
    payoutMonths: [3, 6, 9, 12],
    isShariah: true,
    grade: 'A',
    gradeReason:
      'Consistent quarterly dividend payer with low debt, guaranteed gas pricing framework, and resilient agricultural demand.',
    beginnerSummary:
      'Pakistan\'s largest urea manufacturer. Generates reliable, steady cash flows and pays chunky quarterly dividends.',
    targetStreak: 2,
  },
  {
    ticker: 'HUBC',
    name: 'Hub Power Company',
    sector: 'Power Generation',
    price: 211.22,
    dividendYieldPct: 9.5,
    payoutMonths: [2, 5, 8, 11],
    isShariah: true,
    grade: 'A',
    gradeReason:
      'Largest independent power producer with dollar-indexed base capacity payments and high dividend payout ratio.',
    beginnerSummary:
      'Major electricity supplier with defensive government power contracts. Strong dividend yield distributed across 4 quarters.',
    targetStreak: 2,
  },
  {
    ticker: 'EFERT',
    name: 'Engro Fertilizers',
    sector: 'Fertilizer',
    price: 224.24,
    dividendYieldPct: 5.9,
    payoutMonths: [3, 6, 9, 11],
    isShariah: true,
    grade: 'A',
    gradeReason:
      'Blue-chip fertilizer player with state-of-the-art plant efficiency and high free cash flow conversion.',
    beginnerSummary:
      'Part of the Engro conglomerate, renowned for paying nearly 100% of net profits out to shareholders as dividends.',
    targetStreak: 1,
  },
  {
    ticker: 'MEBL',
    name: 'Meezan Bank',
    sector: 'Islamic Bank',
    price: 545.57,
    dividendYieldPct: 5.6,
    payoutMonths: [2, 5, 8, 10],
    isShariah: true,
    grade: 'A',
    gradeReason:
      'Premier Islamic bank in Pakistan with the lowest cost of deposits (CASA > 85%) and robust asset quality.',
    beginnerSummary:
      'The gold standard of Shariah banking in Pakistan. High return on equity and compounding quarterly cash payouts.',
    targetStreak: 3,
  },
  {
    ticker: 'POL',
    name: 'Pakistan Oilfields',
    sector: 'Oil & Gas Exploration',
    price: 705.74,
    dividendYieldPct: 14.2,
    payoutMonths: [1, 9],
    isShariah: true,
    grade: 'A',
    gradeReason:
      'Zero debt balance sheet with high cash holdings and direct USD revenue hedge from international oil benchmarks.',
    beginnerSummary:
      'Explores and produces oil and gas. Because it has no debt and earns in dollars, it passes huge chunky payouts directly to investors.',
    targetStreak: 3,
  },
  {
    ticker: 'OGDC',
    name: 'Oil & Gas Dev Co',
    sector: 'Oil & Gas Exploration',
    price: 275.25,
    dividendYieldPct: 6.8,
    payoutMonths: [3, 6, 9, 11],
    isShariah: true,
    grade: 'A',
    gradeReason:
      'State-backed national energy champion holding the largest hydrocarbon reserve base in Pakistan.',
    beginnerSummary:
      'The sovereign energy backbone of Pakistan. Regular quarterly dividends backed by state-owned exploration fields.',
    targetStreak: 2,
  },
  {
    ticker: 'PPL',
    name: 'Pakistan Petroleum',
    sector: 'Oil & Gas Exploration',
    price: 196.56,
    dividendYieldPct: 6.1,
    payoutMonths: [4, 10],
    isShariah: true,
    grade: 'A',
    gradeReason:
      'Pioneer of Sui gas field, expanding offshore and frontier exploration with healthy dividend history.',
    beginnerSummary:
      'Key domestic natural gas producer. Pays semi-annual dividends and provides long-term energy resource exposure.',
    targetStreak: -1,
  },
  {
    ticker: 'BIPL',
    name: 'BankIslami Pakistan',
    sector: 'Islamic Bank',
    price: 23.95,
    dividendYieldPct: 11.5,
    payoutMonths: [3, 8],
    isShariah: true,
    grade: 'A',
    gradeReason:
      'Rapidly growing Islamic commercial franchise with improving margins and clean loan book.',
    beginnerSummary:
      'Fast-expanding pure Islamic commercial bank offering an affordable share price and attractive dividend distribution.',
    targetStreak: 3,
  },
  {
    ticker: 'MTL',
    name: 'Millat Tractors',
    sector: 'Auto Assembler',
    price: 294.13,
    dividendYieldPct: 7.1,
    payoutMonths: [2, 10],
    isShariah: true,
    grade: 'A',
    gradeReason:
      'Dominant 70%+ market share in domestic agricultural tractors with unmatched brand moat and zero debt.',
    beginnerSummary:
      'Builds Massey Ferguson tractors essential to Pakistan\'s farming heartland. Highly cash-generative industrial leader.',
    targetStreak: -1,
  },

  // Conventional Grade A (6 stocks)
  {
    ticker: 'MCB',
    name: 'MCB Bank',
    sector: 'Commercial Bank',
    price: 391.03,
    dividendYieldPct: 9.2,
    payoutMonths: [3, 6, 8, 11],
    isShariah: false,
    grade: 'A',
    gradeReason:
      'Consistently the most efficient conventional private bank with impeccable capital adequacy and discipline.',
    beginnerSummary:
      'One of the best-managed commercial banks in South Asia, famous for paying 4 solid quarterly dividends year after year.',
    targetStreak: -1,
  },
  {
    ticker: 'UBL',
    name: 'United Bank',
    sector: 'Commercial Bank',
    price: 301.21,
    dividendYieldPct: 10.6,
    payoutMonths: [2, 5, 8, 11],
    isShariah: false,
    grade: 'A',
    gradeReason:
      'Massive international presence, strong corporate deposit base, and exceptionally generous payout policy.',
    beginnerSummary:
      'Large commercial lender with top-tier dividend payout track record over the last two decades.',
    targetStreak: -1,
  },
  {
    ticker: 'HBL',
    name: 'Habib Bank',
    sector: 'Commercial Bank',
    price: 286.72,
    dividendYieldPct: 8.4,
    payoutMonths: [3, 6, 8, 11],
    isShariah: false,
    grade: 'A',
    gradeReason:
      'Largest private banking network in Pakistan with unmatched branch coverage and retail liquidity.',
    beginnerSummary:
      'Pakistan\'s oldest and largest private bank by network size, delivering steady quarterly dividends to shareholders.',
    targetStreak: 2,
  },
  {
    ticker: 'BAHL',
    name: 'Bank AL Habib',
    sector: 'Commercial Bank',
    price: 163.42,
    dividendYieldPct: 9.2,
    payoutMonths: [3, 8],
    isShariah: false,
    grade: 'A',
    gradeReason:
      'Conservative trade-finance powerhouse with near-zero non-performing loan ratio and stable earnings.',
    beginnerSummary:
      'Trade finance specialist known for rock-solid risk management and dependable semi-annual cash dividends.',
    targetStreak: -1,
  },
  {
    ticker: 'BAFL',
    name: 'Bank Alfalah',
    sector: 'Commercial Bank',
    price: 58.13,
    dividendYieldPct: 10.3,
    payoutMonths: [3, 8, 10],
    isShariah: false,
    grade: 'A',
    gradeReason:
      'Backed by Abu Dhabi Group, aggressive digital banking expansion and rising net interest margins.',
    beginnerSummary:
      'Progressive commercial bank with attractive valuation multiples and frequent interim dividend payouts.',
    targetStreak: -2,
  },
  {
    ticker: 'INDU',
    name: 'Indus Motor Company',
    sector: 'Auto Assembler',
    price: 1827.81,
    dividendYieldPct: 11.0,
    payoutMonths: [2, 5, 9],
    isShariah: false,
    grade: 'A',
    gradeReason:
      'Exclusive manufacturer of Toyota in Pakistan with substantial cash balance and high pricing power.',
    beginnerSummary:
      'Toyota assembler with virtually negative net working capital and consistent payout of surplus treasury income.',
    targetStreak: 4,
  },

  // Grade B & C Yield Traps (3 stocks)
  {
    ticker: 'NBP',
    name: 'National Bank of Pakistan',
    sector: 'Commercial Bank',
    price: 174.80,
    dividendYieldPct: 20.0,
    payoutMonths: [3],
    isShariah: false,
    grade: 'C',
    gradeReason:
      'One-off pension litigation settlement created a temporary accounting spike in dividend distribution.',
    trapWarning:
      'Extreme 20.2% yield is distorted by a one-off historical pension litigation payout resolution, not repeatable operational dividend earnings.',
    beginnerSummary:
      'State bank showing an alluring 20%+ yield, but this is a classic yield trap fueled by non-recurring legal resolution.',
    targetStreak: 2,
  },
  {
    ticker: 'KAPCO',
    name: 'Kot Addu Power Company',
    sector: 'Power Generation',
    price: 25.99,
    dividendYieldPct: 11.5,
    payoutMonths: [10],
    isShariah: true,
    grade: 'C',
    gradeReason:
      'Core sovereign Power Purchase Agreement (PPA) expired; cash flows transitioning to uncertain open competitive trading.',
    trapWarning:
      'Power Purchase Agreement (PPA) expired / transitioning to competitive market, long-term operational cash flows and capacity payments uncertain.',
    beginnerSummary:
      'Historic high yielder whose multi-decade guaranteed power contract has expired. High current yield carries terminal risk.',
    targetStreak: 3,
  },
  {
    ticker: 'LOTCHEM',
    name: 'Lotte Chemical Pakistan',
    sector: 'Chemicals',
    price: 25.21,
    dividendYieldPct: 25.8,
    payoutMonths: [4],
    isShariah: true,
    grade: 'C',
    gradeReason:
      'Pure-play purified terephthalic acid (PTA) manufacturer vulnerable to volatile international commodity petrochemical spreads.',
    trapWarning:
      'Highly cyclical petrochemical margins subject to volatile international PTA-PX spreads; dividend payouts swing wildly year to year.',
    beginnerSummary:
      'Cyclical commodity producer. When global petrochemical margins peak, payouts are huge; when they crash, dividends vanish.',
    targetStreak: -3,
  },
];

export const PSX_STOCKS: PsxStock[] = STOCK_CONFIGS.map((cfg) => {
  const history = generateStockHistory(cfg.price, cfg.targetStreak, 30);
  const streak = computeStreakStats(history, cfg.grade === 'A');

  return {
    ticker: cfg.ticker,
    name: cfg.name,
    sector: cfg.sector,
    price: cfg.price,
    dividendYieldPct: cfg.dividendYieldPct,
    payoutMonths: cfg.payoutMonths,
    isShariah: cfg.isShariah,
    grade: cfg.grade,
    gradeReason: cfg.gradeReason,
    trapWarning: cfg.trapWarning,
    beginnerSummary: cfg.beginnerSummary,
    history,
    streak,
  };
});

// ---------------------------------------------------------------------------
// 3. PRESET PROFILES (Phase 2 Upgrade with Multi-Asset, Goals, and Vehicles)
// ---------------------------------------------------------------------------

export interface PresetProfileConfig {
  id: string;
  name: string;
  subtitle: string;
  profile: UserProfile;
}

const RAW_PRESETS: PresetProfileConfig[] = [
  {
    id: 'junior-engineer',
    name: 'Junior Software Engineer',
    subtitle: 'Age 24 • Rs 2 Lac/mo • 12% Raises • Rs 100k SIP • Wedding & Home Goals',
    profile: {
      role: 'salaried',
      gender: 'male',
      age: 24,
      retirementAge: 55,
      maritalStatus: 'unmarried',
      familyMembers: 1,
      isBreadwinner: false,
      monthlyIncomePkr: 200000,
      annualSalaryRaisePct: 12,
      lumpSumPkr: 0,
      monthlyInvestPkr: 100000,
      currentCashReservePkr: 200000,
      expenses: {
        fuelAndCommute: 15000,
        utilitiesAndInternet: 20000,
        groceriesAndFood: 25000,
        rentOrHousing: 15000,
        familyAndOther: 10000,
      },
      taxStatus: 'filer',
      shariahOnly: true,
      includeZakat: false,
      reinvestDividends: true,
      inflationAdjusted: true,
      annualInflationPct: 8,
      dividendGrowthPct: 10,
      opportunityCostReturnPct: 10,
      usdToPkr: 276.5,
      goldPerTolaPkr: 385436,
      petrolPricePerLitre: 322,
      gridRatePerKwh: 55,
      solarKw: 0,
      solarTariffMode: 'none',
      dailyCommuteKm: 25,
      assetBuckets: [
        {
          id: 'psx-dividends',
          label: 'PSX Dividend Equities',
          currentValuePkr: 0,
          monthlySplitPct: 50,
          expectedAnnualReturnPct: 14,
        },
        {
          id: 'gold',
          label: '24K Physical Gold',
          currentValuePkr: 0,
          monthlySplitPct: 20,
          expectedAnnualReturnPct: 12,
        },
        {
          id: 'real-estate',
          label: 'Real Estate / Land',
          currentValuePkr: 0,
          monthlySplitPct: 15,
          expectedAnnualReturnPct: 13,
        },
        {
          id: 'money-market',
          label: 'Shariah Money Market',
          currentValuePkr: 0,
          monthlySplitPct: 10,
          expectedAnnualReturnPct: 11,
        },
        {
          id: 'cash',
          label: 'Emergency Cash',
          currentValuePkr: 200000,
          monthlySplitPct: 5,
          expectedAnnualReturnPct: 8,
        },
      ],
      lifeGoals: [
        {
          id: 'goal-wedding',
          name: 'Wedding Ceremony',
          targetAge: 28,
          costInTodaysPkr: 2500000,
        },
        {
          id: 'goal-home-dp',
          name: 'Home Downpayment',
          targetAge: 33,
          costInTodaysPkr: 5000000,
        },
      ],
      vehicles: [
        {
          id: 'owned-bike',
          name: 'Existing Petrol 70cc Bike',
          fuelType: 'petrol',
          pricePkr: 150000,
          isCurrentVehicle: true,
          kmPerLitre: 45,
          fiveYearDepreciationPct: 30,
          annualMaintenancePkr: 25000,
        },
        {
          id: 'yadea-m3',
          name: 'Yadea M3 E-Scooty',
          fuelType: 'e-scooty',
          pricePkr: 174000,
          kwhPer100Km: 3.5,
          fiveYearDepreciationPct: 35,
          // Includes a battery-replacement reserve (~Rs 45k at year ~4
          // amortized) — e-scooty packs are a real mid-life cost (NOTES #21)
          annualMaintenancePkr: 19000,
        },
        {
          id: 'alektra-mini',
          name: 'Alektra MINI X2 EV',
          fuelType: 'ev',
          pricePkr: 1095000,
          kwhPer100Km: 10.0,
          fiveYearDepreciationPct: 35,
          annualMaintenancePkr: 25000,
        },
      ],
    },
  },
  {
    id: 'lump-sum-30lac',
    name: 'Rs 30 Lac Lump Sum Investor',
    subtitle: 'Age 32 • Married Breadwinner • Rs 3M Capital • Immediate Passive Flow',
    profile: {
      role: 'salaried',
      gender: 'male',
      age: 32,
      retirementAge: 60,
      maritalStatus: 'married',
      familyMembers: 3,
      isBreadwinner: true,
      monthlyIncomePkr: 250000,
      annualSalaryRaisePct: 8,
      lumpSumPkr: 3000000,
      monthlyInvestPkr: 0,
      currentCashReservePkr: 600000,
      expenses: {
        fuelAndCommute: 25000,
        utilitiesAndInternet: 30000,
        groceriesAndFood: 40000,
        rentOrHousing: 15000,
        familyAndOther: 10000,
      },
      taxStatus: 'filer',
      shariahOnly: false,
      includeZakat: false,
      reinvestDividends: false,
      inflationAdjusted: false,
      annualInflationPct: 8,
      dividendGrowthPct: 8,
      opportunityCostReturnPct: 10,
      usdToPkr: 276.5,
      goldPerTolaPkr: 385436,
      petrolPricePerLitre: 322,
      gridRatePerKwh: 55,
      solarKw: 0,
      solarTariffMode: 'none',
      dailyCommuteKm: 30,
      assetBuckets: [
        {
          id: 'psx-dividends',
          label: 'PSX Dividend Equities',
          currentValuePkr: 3000000,
          monthlySplitPct: 70,
          expectedAnnualReturnPct: 14,
        },
        {
          id: 'money-market',
          label: 'Bank Term Deposits',
          currentValuePkr: 0,
          monthlySplitPct: 20,
          expectedAnnualReturnPct: 11,
        },
        {
          id: 'cash',
          label: 'Cash Reserve',
          currentValuePkr: 600000,
          monthlySplitPct: 10,
          expectedAnnualReturnPct: 8,
        },
      ],
      lifeGoals: [
        {
          id: 'goal-kids-education',
          name: 'Children Higher Education',
          targetAge: 45,
          costInTodaysPkr: 4000000,
        },
      ],
      vehicles: [
        {
          id: 'owned-alsvin',
          name: 'Changan Alsvin 1.3L Petrol',
          fuelType: 'petrol',
          pricePkr: 2500000,
          isCurrentVehicle: true,
          kmPerLitre: 13,
          fiveYearDepreciationPct: 35,
          annualMaintenancePkr: 60000,
        },
        {
          id: 'honri-ve2',
          name: 'Honri Ve 2.0 EV',
          fuelType: 'ev',
          pricePkr: 3599000,
          kwhPer100Km: 14.0,
          fiveYearDepreciationPct: 35,
          annualMaintenancePkr: 20000,
        },
      ],
    },
  },
  {
    id: 'solar-commuter',
    name: 'Solar Home + SUV vs EV + House Build',
    subtitle: 'Age 28 • 22 kW Solar • House Build @ 30 (Rs 1.8 Cr) • SUV vs EV TCO',
    profile: {
      role: 'business',
      gender: 'male',
      age: 28,
      retirementAge: 55,
      maritalStatus: 'married',
      familyMembers: 2,
      isBreadwinner: true,
      monthlyIncomePkr: 450000,
      annualSalaryRaisePct: 10,
      lumpSumPkr: 1500000,
      monthlyInvestPkr: 150000,
      currentCashReservePkr: 1200000,
      expenses: {
        fuelAndCommute: 40000,
        utilitiesAndInternet: 25000,
        groceriesAndFood: 45000,
        rentOrHousing: 20000,
        familyAndOther: 15000,
      },
      taxStatus: 'filer',
      shariahOnly: true,
      includeZakat: false,
      reinvestDividends: true,
      inflationAdjusted: true,
      annualInflationPct: 8,
      dividendGrowthPct: 10,
      opportunityCostReturnPct: 10,
      usdToPkr: 276.5,
      goldPerTolaPkr: 385436,
      petrolPricePerLitre: 322,
      gridRatePerKwh: 55,
      solarKw: 10,
      solarTariffMode: 'net-metering-legacy',
      dailyCommuteKm: 45,
      assetBuckets: [
        {
          id: 'psx-dividends',
          label: 'PSX Dividend Equities',
          currentValuePkr: 1500000,
          monthlySplitPct: 40,
          expectedAnnualReturnPct: 14,
        },
        {
          id: 'real-estate',
          label: 'Paragon City Plot',
          currentValuePkr: 12000000,
          monthlySplitPct: 30,
          expectedAnnualReturnPct: 13,
        },
        {
          id: 'gold',
          label: 'Physical Gold Tolas',
          currentValuePkr: 2000000,
          monthlySplitPct: 20,
          expectedAnnualReturnPct: 12,
        },
        {
          id: 'cash',
          label: 'Business Cash Reserves',
          currentValuePkr: 1200000,
          monthlySplitPct: 10,
          expectedAnnualReturnPct: 8,
        },
      ],
      lifeGoals: [
        {
          id: 'goal-house-build',
          name: 'Paragon City House Construction',
          targetAge: 30,
          costInTodaysPkr: 18000000,
        },
      ],
      vehicles: [
        {
          id: 'petrol-suv',
          name: 'Kia Sportage Petrol SUV',
          fuelType: 'petrol',
          pricePkr: 6500000,
          isCurrentVehicle: true,
          kmPerLitre: 9,
          fiveYearDepreciationPct: 35,
          annualMaintenancePkr: 90000,
        },
        {
          id: 'nissan-leaf',
          name: 'Nissan Leaf 40 kWh EV',
          fuelType: 'ev',
          pricePkr: 4200000,
          kwhPer100Km: 15.0,
          fiveYearDepreciationPct: 40,
          annualMaintenancePkr: 25000,
        },
        {
          id: 'honri-ve2',
          name: 'Honri Ve 2.0 EV',
          fuelType: 'ev',
          pricePkr: 3599000,
          kwhPer100Km: 14.0,
          fiveYearDepreciationPct: 35,
          annualMaintenancePkr: 20000,
        },
        {
          id: 'alsvin-petrol',
          name: 'Changan Alsvin Sedan',
          fuelType: 'petrol',
          pricePkr: 3800000,
          kmPerLitre: 13,
          fiveYearDepreciationPct: 35,
          annualMaintenancePkr: 50000,
        },
        {
          id: 'yadea-m3',
          name: 'Yadea M3 E-Scooty',
          fuelType: 'e-scooty',
          pricePkr: 174000,
          kwhPer100Km: 3.5,
          fiveYearDepreciationPct: 35,
          // Includes a battery-replacement reserve (~Rs 45k at year ~4
          // amortized) — e-scooty packs are a real mid-life cost (NOTES #21)
          annualMaintenancePkr: 19000,
        },
      ],
    },
  },
];

export type PresetProfileItem = PresetProfileConfig & UserProfile;

export const PRESET_PROFILES: PresetProfileItem[] & {
  'junior-engineer': PresetProfileItem;
  'lump-sum-30lac': PresetProfileItem;
  'solar-commuter': PresetProfileItem;
  [key: string]: any;
} = (() => {
  const list = RAW_PRESETS.map((p) => {
    // Also include backward compatibility fields for older tests
    const compat = {
      ...p.profile,
      currentVehicleType:
        p.id === 'junior-engineer'
          ? 'petrol-bike'
          : 'petrol-car',
      currentVehicleResalePkr:
        p.id === 'junior-engineer'
          ? 150000
          : p.id === 'lump-sum-30lac'
          ? 2500000
          : 3800000,
      id: p.id,
      name: p.name,
      subtitle: p.subtitle,
      profile: {
        ...p.profile,
        currentVehicleType:
          p.id === 'junior-engineer'
            ? 'petrol-bike'
            : 'petrol-car',
        currentVehicleResalePkr:
          p.id === 'junior-engineer'
            ? 150000
            : p.id === 'lump-sum-30lac'
            ? 2500000
            : 3800000,
      },
    };
    return compat as unknown as PresetProfileItem;
  });

  const record: any = [...list];
  list.forEach((item) => {
    record[item.id] = item;
    record[item.name] = item;
  });
  // Convenience aliases
  record['junior-dev'] = record['junior-engineer'];
  record['lump-sum'] = record['lump-sum-30lac'];
  record['solar-ev'] = record['solar-commuter'];

  return record;
})();
