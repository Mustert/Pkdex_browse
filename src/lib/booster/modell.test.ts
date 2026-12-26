import { describe, expect, it } from 'vitest';
import { editionsAnalyse } from '$lib/collection/analyse';
import type { Card, Edition, Rarity } from '$lib/data/types';
import cardsJson from '../../../static/data/cards.json';
import editionsJson from '../../../static/data/editions.json';
import raritiesJson from '../../../static/data/rarities.json';
import { boosterModell, GALERIE, hauptEdition, kartenProBooster } from './modell';

const karten = cardsJson.karten as Card[];
const editionen = editionsJson.editionen as Edition[];
const rarities = raritiesJson.seltenheiten as unknown as Rarity[];

const mitBooster = editionen.filter((e) => !hauptEdition(e.kuerzel));
const analyse = (besitz: Set<string>, ks = karten) =>
  new Map(editionsAnalyse(ks, editionen, rarities, besitz).map((a) => [a.edition.kuerzel, a]));

describe('Booster-Modelle gegen den echten Datensatz', () => {
  it('Boostergröße: 30C 5 Karten, CEL 4 Karten, alle anderen 10', () => {
    for (const e of mitBooster) {
      const erwartet = { '30C': 5, CEL: 4 }[e.kuerzel] ?? 10;
      expect(kartenProBooster(boosterModell(e)), e.kuerzel).toBe(erwartet);
    }
  });

  it('Slots sind wohlgeformt: Chancen ≤ 1, Mehrfach-Slots ohne Treffer', () => {
    for (const e of mitBooster) {
      for (const slot of boosterModell(e).slots) {
        const summe =
          (slot.nichtErfasst ?? 0) + (slot.treffer ?? []).reduce((s, t) => s + t.chance, 0);
        expect(summe, e.kuerzel).toBeLessThanOrEqual(1);
        if (slot.anzahl > 1) expect(summe, e.kuerzel).toBe(0);
      }
    }
  });

  it('jede Seltenheit einer Edition ist ziehbar und jeder Slot hat Karten', () => {
    for (const e of mitBooster) {
      const vorhanden = new Set(
        karten.filter((k) => k.editionKuerzel === e.kuerzel).map((k) => k.seltenheitDe)
      );
      const { slots } = boosterModell(e);
      const pools = new Set(slots.flatMap((s) => [...s.basis, ...(s.treffer ?? []).map((t) => t.pool)]));
      for (const r of vorhanden) if (r) expect(pools.has(r), `${e.kuerzel}: ${r}`).toBe(true);
      for (const s of slots) {
        expect(s.basis.some((r) => vorhanden.has(r)), `${e.kuerzel}: ${s.basis}`).toBe(true);
      }
    }
  });

  it('nie mehr neue Karten als Karten im Booster', () => {
    for (const a of analyse(new Set()).values()) {
      expect(a.neueKartenPMindestens.length - 1).toBeLessThanOrEqual(a.kartenProBooster);
      expect(a.neueKartenErwartung).toBeLessThanOrEqual(a.kartenProBooster);
    }
  });
});

describe('30 Jahre', () => {
  it('garantiertes Pikachu: fehlt es, ist ein neues Pokémon sicher', () => {
    expect(analyse(new Set()).get('30C')!.neuesPokemonChance).toBeCloseTo(1, 10);
  });

  it('mit Pikachu in der Sammlung ist es nicht mehr sicher', () => {
    const alleAusserEinem = karten.filter(
      (k) => k.editionKuerzel === '30C' && k.nummer !== '001'
    );
    const a = analyse(new Set(alleAusserEinem.map((k) => k.id))).get('30C')!;
    expect(a.neuesPokemonChance).toBeLessThan(1);
  });
});

describe('Galerie-Untersets', () => {
  it('haben keinen eigenen Booster und verweisen auf die Hauptedition', () => {
    const a = analyse(new Set());
    for (const [tg, haupt] of [['BRS:TG', 'BRS'], ['CRZ:GG', 'CRZ']]) {
      expect(a.get(tg)!.inBoosternVon).toBe(haupt);
      expect(a.get(tg)!.kartenProBooster).toBe(0);
      expect(a.get(tg)!.neueKartenErwartung).toBe(0);
      expect(a.get(haupt)!.inBoosternVon).toBeNull();
    }
  });

  it('jedes Unterset im Datensatz ist einer Hauptedition mit Galerie-Slot zugeordnet', () => {
    for (const e of editionen.filter((x) => x.kuerzel.includes(':'))) {
      const haupt = editionen.find((x) => x.kuerzel === hauptEdition(e.kuerzel));
      expect(haupt, e.kuerzel).toBeDefined();
      const pools = boosterModell(haupt!).slots.flatMap((s) => (s.treffer ?? []).map((t) => t.pool));
      expect(pools).toContain(GALERIE);
    }
  });

  it('eine nur in der Galerie fehlende Spezies zählt beim Booster der Hauptedition', () => {
    const ed = (kuerzel: string): Edition => ({
      kuerzel,
      name: kuerzel,
      serie: 'Schwert & Schild',
      erscheinungsdatum: '2022-02-25',
      anzahlKarten: 1
    });
    const k = (id: string, editionKuerzel: string, dex: number): Card => ({
      id,
      editionKuerzel,
      nummer: '001',
      name: id,
      seltenheitDe: 'selten',
      dexIds: [dex],
      bild: null
    });
    const [brs] = editionsAnalyse(
      [k('a', 'BRS', 1), k('b', 'BRS:TG', 2)],
      [ed('BRS'), ed('BRS:TG')],
      rarities,
      new Set(['a'])
    );
    expect(brs.neueKartenErwartung).toBeCloseTo(1 / 8, 10);
  });
});
