import type { Edition } from '$lib/data/types';

/**
 * Booster-Aufbau: welche Karten-Slots ein Booster hat und aus welchem
 * Seltenheits-Pool jeder Slot zieht. Grundlage ist das Modell der Serie;
 * Editionen mit eigenem Aufbau stehen in NACH_EDITION.
 *
 * Jeder Slot steht für echte Karten im Booster, die Summe der Slots ist also
 * die Boostergröße. Seltene Treffer ERSETZEN die übliche Karte ihres Slots.
 *
 * Die Trefferquoten sind Mittelwerte aus Community-Öffnungen, keine offiziellen
 * Angaben; innerhalb einer Seltenheit gilt Gleichverteilung.
 */

/** Statt der üblichen Karte liegt mit `chance` eine aus diesem Pool im Slot. */
export interface Treffer {
  /** Seltenheits-Schlüssel (Rarity.de) oder GALERIE. */
  pool: string;
  /** 0–1, pro Booster. */
  chance: number;
}

export interface BoosterSlot {
  /** Karten in diesem Slot. Mehr als eine nur ohne `treffer`/`nichtErfasst`. */
  anzahl: number;
  /** Seltenheiten, aus deren gemeinsamem Pool die übliche Karte stammt. */
  basis: readonly string[];
  /** Führt die Edition einen Treffer-Pool nicht, fällt dessen Chance an `basis`. */
  treffer?: readonly Treffer[];
  /** Chance auf Karten, die der Datensatz nicht führt (zählen nie als neu). */
  nichtErfasst?: number;
}

export interface BoosterModell {
  slots: readonly BoosterSlot[];
}

/** Pseudo-Seltenheit: eine beliebige Karte aus dem Galerie-Unterset der Edition. */
export const GALERIE = '#galerie';

const HAEUFIG = 'häufig';
const UNGEWOEHNLICH = 'nicht so häufig';
const SELTEN = 'selten';
const REVERSE = [HAEUFIG, UNGEWOEHNLICH, SELTEN];

/** Karmesin & Purpur: 4 häufige, 3 nicht so häufige, 3 Foil-Karten. */
const KARMESIN_PURPUR: BoosterModell = {
  slots: [
    { anzahl: 4, basis: [HAEUFIG] },
    { anzahl: 3, basis: [UNGEWOEHNLICH] },
    {
      anzahl: 1, // erster Reverse-Slot
      basis: REVERSE,
      treffer: [
        { pool: 'selten, ASS-KLASSE', chance: 1 / 20 },
        { pool: 'selten, Schillernd', chance: 1 / 25 },
        { pool: 'ultraselten, Schillernd', chance: 1 / 130 }
      ]
    },
    {
      anzahl: 1, // zweiter Reverse-Slot
      basis: REVERSE,
      treffer: [
        { pool: 'selten, Illustration', chance: 1 / 12 },
        { pool: 'selten, besondere Illustration', chance: 1 / 60 },
        { pool: 'selten, Schwarz Weiß', chance: 1 / 60 },
        { pool: 'hyperselten', chance: 1 / 100 }
      ]
    },
    {
      anzahl: 1, // „selten oder besser“
      basis: [SELTEN],
      treffer: [
        { pool: 'doppelselten', chance: 0.35 },
        { pool: 'ultraselten', chance: 1 / 13 }
      ]
    }
  ]
};

/** Mega-Entwicklung: Aufbau wie Karmesin & Purpur, aber hit-dichter. */
const MEGA_ENTWICKLUNG: BoosterModell = {
  slots: [
    { anzahl: 4, basis: [HAEUFIG] },
    { anzahl: 3, basis: [UNGEWOEHNLICH] },
    { anzahl: 1, basis: REVERSE },
    {
      anzahl: 1,
      basis: REVERSE,
      treffer: [
        { pool: 'selten, Illustration', chance: 1 / 11 },
        { pool: 'selten, besondere Illustration', chance: 1 / 45 },
        { pool: 'hyperselten, Mega', chance: 1 / 120 }
      ]
    },
    {
      anzahl: 1,
      basis: [SELTEN],
      treffer: [
        { pool: 'doppelselten', chance: 0.4 },
        { pool: 'ultraselten', chance: 1 / 9 }
      ]
    }
  ]
};

/**
 * Schwert & Schild: 5 häufige, 3 nicht so häufige, Reverse, „selten oder besser“.
 * „besonders selten“ bündelt im Datensatz V/VMAX/VSTAR, Radiant, Amazing und
 * alle versteckten Seltenen (Rainbow/Gold/Secret).
 *
 * Karten einer Trainer-/Galar-Galerie liegen anstelle der Reverse-Karte bei.
 */
function schwertSchild(galerieChance = 0): BoosterModell {
  return {
    slots: [
      { anzahl: 5, basis: [HAEUFIG] },
      { anzahl: 3, basis: [UNGEWOEHNLICH] },
      {
        anzahl: 1,
        basis: REVERSE,
        treffer: galerieChance > 0 ? [{ pool: GALERIE, chance: galerieChance }] : []
      },
      {
        anzahl: 1,
        basis: [SELTEN],
        treffer: [
          { pool: 'besonders selten', chance: 1 / 3 },
          { pool: 'ultraselten', chance: 1 / 10 }
        ]
      }
    ]
  };
}

const MIT_TRAINER_GALERIE = schwertSchild(1 / 8);
const MIT_GALAR_GALERIE = schwertSchild(0.3);

/**
 * Celebrations: 4 Karten, keine häufigen. Aufteilung aus 541 geöffneten
 * Boostern; die Classic Collection (ca. 40 %) fehlt im Datensatz.
 */
const CELEBRATIONS: BoosterModell = {
  slots: [
    { anzahl: 3, basis: [SELTEN] },
    {
      anzahl: 1,
      basis: [SELTEN],
      treffer: [
        { pool: 'besonders selten', chance: 0.34 },
        { pool: 'ultraselten', chance: 0.04 }
      ],
      nichtErfasst: 0.4
    }
  ]
};

/**
 * 30 Jahre: 5 Karten, die letzte ist immer ein Pikachu. Quoten aus rund 4000
 * Boostern (RGB: ein einziger Fund); die Classic Collection fehlt im Datensatz.
 */
const DREISSIG_JAHRE: BoosterModell = {
  slots: [
    { anzahl: 2, basis: [HAEUFIG] },
    {
      anzahl: 1,
      basis: [HAEUFIG],
      treffer: [{ pool: 'selten, Illustration', chance: 1 / 5 }],
      nichtErfasst: 1 / 10
    },
    {
      anzahl: 1,
      basis: [SELTEN],
      treffer: [
        { pool: 'doppelselten', chance: 1 / 4 },
        { pool: 'selten, besondere Illustration', chance: 1 / 20 },
        { pool: 'selten, futuristisch', chance: 1 / 100 },
        { pool: 'selten, RGB', chance: 1 / 4000 }
      ]
    },
    { anzahl: 1, basis: ['selten, Pikachu-Kunst'] }
  ]
};

const NACH_SERIE: Record<string, BoosterModell> = {
  'Karmesin & Purpur': KARMESIN_PURPUR,
  'Mega-Entwicklung': MEGA_ENTWICKLUNG,
  'Schwert & Schild': schwertSchild()
};

/** Abweichungen vom Serienmodell, nach Set-Kürzel. */
const NACH_EDITION: Record<string, BoosterModell> = {
  CEL: CELEBRATIONS,
  BRS: MIT_TRAINER_GALERIE,
  ASR: MIT_TRAINER_GALERIE,
  LOR: MIT_TRAINER_GALERIE,
  SIT: MIT_TRAINER_GALERIE,
  CRZ: MIT_GALAR_GALERIE,
  '30C': DREISSIG_JAHRE
};

/** Untersets ohne eigene Booster -> Edition, in deren Boostern sie stecken. */
const GALERIE_VON: Record<string, string> = {
  'BRS:TG': 'BRS',
  'ASR:TG': 'ASR',
  'LOR:TG': 'LOR',
  'SIT:TG': 'SIT',
  'CRZ:GG': 'CRZ'
};

/** Kürzel der Hauptedition, falls es diese Edition nicht als eigenen Booster gibt. */
export function hauptEdition(kuerzel: string): string | null {
  return GALERIE_VON[kuerzel] ?? null;
}

/** Booster-Modell einer Edition; unbekannte Serien gelten als Karmesin & Purpur. */
export function boosterModell(edition: Pick<Edition, 'kuerzel' | 'serie'>): BoosterModell {
  return NACH_EDITION[edition.kuerzel] ?? NACH_SERIE[edition.serie] ?? KARMESIN_PURPUR;
}

export function kartenProBooster(modell: BoosterModell): number {
  return modell.slots.reduce((n, slot) => n + slot.anzahl, 0);
}
