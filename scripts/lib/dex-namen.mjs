/**
 * Leitet National-Dex-Nummern aus deutschen Kartennamen ab.
 *
 * Notloesung fuer Pokémon-Karten, bei denen TCGdex (noch) kein `dexId` liefert,
 * z. B. kurz nach Erscheinen eines Sets. Nur auf Karten der Kategorie "Pokémon"
 * anwenden - "Relaxo-Puppe" ist eine Item-Karte.
 *
 * @param {{ id: number, name: { de: string } }[]} pokemon Eintraege aus pokedex.json
 * @returns {(kartenname: string) => number[]} "Mega-Rayquaza-ex" -> [384]; ohne Treffer []
 */
export function createDexNamen(pokemon) {
  // Laengste Namen zuerst, damit "Porygon-Z" vor "Porygon" greift.
  const muster = pokemon
    .filter((p) => p.name.de)
    .sort((a, b) => b.name.de.length - a.name.de.length)
    .map((p) => ({
      id: p.id,
      // Nur ganze Woerter: "Mew" darf nicht in "Mewtu" treffen.
      regex: new RegExp(`(?<![\\p{L}\\p{N}])${escapeRegex(p.name.de)}(?![\\p{L}\\p{N}])`, 'u')
    }));

  return (kartenname) => {
    const ids = [];
    let rest = kartenname;
    for (const { id, regex } of muster) {
      if (!regex.test(rest)) continue;
      ids.push(id);
      // Treffer entfernen, damit kuerzere Namen nicht darin nochmals treffen.
      rest = rest.replace(regex, '|');
    }
    return ids;
  };
}

/** @param {string} s */
function escapeRegex(s) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}
