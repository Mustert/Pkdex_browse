import { describe, expect, it } from 'vitest';
import { createDexNamen } from '../../../scripts/lib/dex-namen.mjs';

const namen: [number, string][] = [
  [29, 'Nidoran♀'],
  [32, 'Nidoran♂'],
  [137, 'Porygon'],
  [150, 'Mewtu'],
  [151, 'Mew'],
  [384, 'Rayquaza'],
  [474, 'Porygon-Z'],
  [479, 'Rotom']
];
const dexAusName = createDexNamen(namen.map(([id, de]) => ({ id, name: { de } })));

describe('createDexNamen', () => {
  it('erkennt Namen trotz Präfix und Suffix', () => {
    expect(dexAusName('Mega-Rayquaza-ex')).toEqual([384]);
    expect(dexAusName('Hitze-Rotom-ex')).toEqual([479]);
    expect(dexAusName('Nidoran♀')).toEqual([29]);
  });

  it('verwechselt ineinander enthaltene Namen nicht', () => {
    expect(dexAusName('Mewtu-ex')).toEqual([150]);
    expect(dexAusName('Porygon-Z')).toEqual([474]);
  });

  it('findet mehrere Pokémon auf einer Karte', () => {
    expect(dexAusName('Mewtu & Mew-GX').sort()).toEqual([150, 151]);
  });

  it('liefert ohne Treffer eine leere Liste', () => {
    expect(dexAusName('Unbekannt')).toEqual([]);
  });
});
