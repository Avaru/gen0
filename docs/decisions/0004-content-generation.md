# 0004: Content generation

Compose fictional results from human-made fragments rather than inventing list entries. Keep content in `src/data/` and composition in setting patterns; preserve duplicate weights and pass filtering options through nested calls.

- Keep known setting names separate from generated companies, products, places, and histories. Known corporations retain individual source links and receive no invented details. Generated prices, populations, ratings, and histories are fictional.
- Reuse shared composition helpers for nested names and products so flavor rules stay consistent. Request names alone when details are unused. Recursive company generation uses bounded retries and existing-fragment fallbacks. Gang names use distinct prefixes. Bar owners drawn from the runner pool use base aliases.
- Store company-event templates and wording alternatives as editable data. Preserve event-type weights and chronological histories rather than letting template length affect selection.
- Augmentations and weapons use flavor-aware manufacturers and labels. Augmentation-to-archetype links support character generation without restricting the standalone pool. Generated equipment makes no game-statistics or canon-product claims; see the [character data model](../character-data-model.md).
- Keep runner appearance in dedicated trait pools. Mothership characters reuse Generic Cyberpunk looks, capitalized and shown below the trinket/patch line in both Details and the mini character sheet. Never Midnight uses its approved everyday appearance and occupation data rather than inheriting Cyberpunk features. Shared data is selected explicitly.
- Never Midnight spells use the bc rulebook's concepts and expressions, preserving duplicate weighting. Store grammatical forms explicitly and compose details from approved types and source phrases.

## Cyberpunk runners

Runner results include an archetype linked to their main profession and a random CBR+PNK angle. Sheet generation and portrait prompts reuse that result; see [character sheets](0005-character-sheets-and-sharing.md) and [portrait prompts](0002-interface-and-navigation.md#sheet-navigation-and-portrait-prompts).

## Nothingness and Puppies

Songs opens by default. When the setting is enabled, old Cyberpunk Prog songs links redirect to its generator or About page. Three title patterns each have a 30% chance. In the Beneath or Inside pattern, the final noun gets a determiner 20% of the time. A numbered title with a subtitle has a 10% chance and adds an adjective to the subtitle half the time. A countable noun ending an `of` phrase or an action title has equal chances of taking `the` or using its plural. The word lists, plural forms, and part numbers live in `src/data/prog-songs.ts`.

Life uses `/nothingness/life`. Each result picks one of the 16 events in `src/data/life-events.ts`, filling in given names, a PhD subject, an A or AA corporation, or a street as needed. People and pets share the British, US American, Spanish, Russian, and German given-name pools. The puppies get two distinct names, and a roleplaying group gets three or four. The organ donation, flat, and debt events can use “finally,” end with “after three, four, or five years,” or omit the timing. Existing Existence links redirect to the corresponding Life page.

## Mothership

Characters use `/mothership/generic`; Details includes the existing Generic Cyberpunk appearance line. Starting skills and scores belong to the same temporary character result, as described in [character sheets](0005-character-sheets-and-sharing.md#mothership-mini-sheet).

Ships use `/mothership/ships`. Half use an edited song title from `src/data/mothership-ship-name-candidates.ts`; the other half use a female given name, choosing British, Spanish, French, or Russian with equal chance among available traditions before selecting from shared filtered lists. Store ship class, Jump rating, matching type, and maintenance issues with the result. The secondary line combines Jump rating 1–3, abbreviated ship class, and a matching type from the supplied table, such as `J1C-I Raider`. Details shows one or two distinct minor maintenance issues, with an independent 20% chance of an additional major issue. These use the supplied maintenance table without game rules.

## Never Midnight

Names reuse German, Russian, and Polish personal-name lists, with German as the default at `/never-midnight/german`. German name details include a Berlin street address and district, without the flat location. The Berliner option at `/never-midnight/berliner` uses 75% German, 10% Polish, and 15% Russian names, all with Berlin addresses. If filtering removes a tradition, the remaining traditions keep their relative weights.

The Address category at `/never-midnight/address` picks an East Berlin street and a house number from 1 to its recorded maximum, with a 25% chance of an A or B suffix. The district appears as secondary text, followed by a randomly chosen flat location when Details is enabled. See [street sources](../east-berlin-street-sources.md).

The Spells category at `/never-midnight/spells` combines the bc rulebook's concept, expression, and shape tables; “that” shapes have a 50% chance of “never”. Details shows a spell type and source beneath each spell.

## Sparkle On

Sparkle On is the setting and Birka is its city. The setting offers Fashion Items, Designers, and Names. Names appears under People at `/sparkle-on/mixed`. It uses the generic Mixed name pools, shows two distinct fashion attributes under the name, and puts the occupation on the first Details line when one was generated. Age follows the occupation. Names and Designers show the attribute icons beside their labels, including when Details is off.

Fashion Items is available at `/sparkle-on/fashion-items`. The name combines the item chosen by slot with its fashion tags. The secondary row shows the attribute icons and names. Tier D gives zero tags and one attribute, C gives one tag and one attribute, B through SS give two distinct tags and one attribute, and SSS gives two distinct tags and two distinct attributes. Details shows the tier. The saved lists in `src/data/fashion.ts` include plural Shoes, Socks, Gloves, Bottoms, and Overalls.

Designers is the default at `/sparkle-on/designers`. Designers have a one-in-three chance of a female personal name, choosing equally among the available US American, British, and French name traditions. The other results use runner aliases. Each designer shows two distinct fashion attributes. Details shows one shared fashion tag with a 20% chance of a second, distinct tag on the first line, followed by the aspect, faction, and occupation on the second line and the twist on the third. An unavailable aspect is omitted from the second line. Each entry in the supplied job, faction, and twist lists is equally likely.

Exact lists, probabilities, and output wording are maintained in data, patterns, and tests. Migration sources and reuse notices remain in [data sources](../data-sources.md) and the linked source documents; excluded content must not be replaced with invented fragments.
