import type { HeroSave, TaskPriority, TimeOfDay } from '../types/arcana';
import { getBossForWins } from './game';

export interface MerlinSpeech {
  quoteId: string;
  kind: 'good-habit' | 'bad-habit-slip';
  title: string;
  text: string;
  tip: string;
}

interface SpeechCtx {
  title: string;
  streak?: number;
  priority?: TaskPriority;
  timeOfDay?: TimeOfDay;
  leveledUp?: boolean;
  bossHpAfter?: number;
  bossName?: string;
}

interface SpeechTemplate {
  id: string;
  tag?: 'morning' | 'evening' | 'streak' | 'priorityA' | 'levelup' | 'bosslow' | 'lowhp' | 'general';
  titleEn: string;
  titleDe: string;
  en: (ctx: SpeechCtx, s: HeroSave) => string;
  de: (ctx: SpeechCtx, s: HeroSave) => string;
  tipEn: string;
  tipDe: string;
}

const GOOD_TEMPLATES: SpeechTemplate[] = [
  {
    id: 'good-01',
    tag: 'morning',
    titleEn: 'Dawn Momentum',
    titleDe: 'Morgendlicher Schwung',
    en: (c, s) => `${s.name}, conquering "${c.title}" early sets the entire day in your favor. Most heroes are still asleep while you forge ahead.`,
    de: (c, s) => `${s.name}, "${c.title}" so früh abzuhaken gibt dem ganzen Tag Rückenwind. Du schreitest voran, während andere noch zögern.`,
    tipEn: 'Carry this calm energy straight into your next priority.',
    tipDe: 'Nimm diese ruhige Energie direkt mit in deine nächste Aufgabe.',
  },
  {
    id: 'good-02',
    tag: 'morning',
    titleEn: 'First Spark Lit',
    titleDe: 'Erster Funke entzündet',
    en: (c) => `One clean dawn victory on "${c.title}". Small bricks laid before noon build fortresses by nightfall.`,
    de: (c) => `Ein sauberer Morgensieg bei "${c.title}". Kleine Steine vor Mittag errichten bis zum Abend eine Festung.`,
    tipEn: 'Protect your focus before distractions knock.',
    tipDe: 'Schütze deinen Fokus, bevor Ablenkungen anklopfen.',
  },
  {
    id: 'good-03',
    tag: 'evening',
    titleEn: 'Lantern Keeper',
    titleDe: 'Hüter der Laterne',
    en: (c, s) => `Even as dusk settles, ${s.name}, you honored "${c.title}". Closing a day with integrity is the rarest magic.`,
    de: (c, s) => `Selbst bei Einbruch der Dämmerung bist du deinem Wort bei "${c.title}" treu geblieben, ${s.name}. Das ist wahre Disziplin.`,
    tipEn: 'Rest well tonight—you earned every star above.',
    tipDe: 'Ruh dich heute Nacht gut aus—du hast es dir verdient.',
  },
  {
    id: 'good-04',
    tag: 'evening',
    titleEn: 'Strong Finish',
    titleDe: 'Starker Tagesabschluss',
    en: (c) => `Finishing "${c.title}" late proves your promise doesn’t expire when energy dips. That quiet grit changes everything.`,
    de: (c) => `"${c.title}" noch spät zu meistern zeigt, dass dein Versprechen auch bei müden Beinen hält.`,
    tipEn: 'Wind down gently so tomorrow starts bright.',
    tipDe: 'Lass den Abend ruhig ausklingen, damit morgen stark beginnt.',
  },
  {
    id: 'good-05',
    tag: 'streak',
    titleEn: 'Unbroken Chain',
    titleDe: 'Ungebrochene Kette',
    en: (c) => `${c.streak} straight victories on "${c.title}"! You aren’t merely trying anymore—this is who you are becoming.`,
    de: (c) => `${c.streak} Siege in Folge bei "${c.title}"! Du versuchst es nicht mehr nur—du bist es geworden.`,
    tipEn: 'Guard the chain tomorrow with a simple 2-minute start.',
    tipDe: 'Schütze diese Serie morgen mit einem leichten 2-Minuten-Start.',
  },
  {
    id: 'good-06',
    tag: 'streak',
    titleEn: 'Tempered Steel',
    titleDe: 'Geschmiedeter Stahl',
    en: (c, s) => `Streak ${c.streak} on "${c.title}", ${s.name}. Repetition turns awkward effort into effortless armor.`,
    de: (c, s) => `Serie ${c.streak} bei "${c.title}", ${s.name}. Wiederholung verwandelt Mühe in eine unerschütterliche Rüstung.`,
    tipEn: 'Confidence grows from kept promises.',
    tipDe: 'Selbstvertrauen wächst durch eingehaltene Versprechen.',
  },
  {
    id: 'good-07',
    tag: 'priorityA',
    titleEn: 'Vanguard Strike!',
    titleDe: 'Vorhut-Schlag!',
    en: (c) => `A Priority-A triumph on "${c.title}"! You chose what mattered most instead of hiding behind easy busywork.`,
    de: (c) => `Ein Priorität-A-Triumph bei "${c.title}"! Du hast das Wichtigste zuerst angepackt statt Kleinigkeiten vorzuschieben.`,
    tipEn: 'One bold strike outweighs ten hesitant steps.',
    tipDe: 'Ein mutiger Schlag wiegt zehn zögerliche Schritte auf.',
  },
  {
    id: 'good-08',
    tag: 'priorityA',
    titleEn: 'Heavy Blade Landed',
    titleDe: 'Schwerer Treffer',
    en: (c, s) => `That Priority-A check on "${c.title}" echoed across the realm, ${s.name}. High-impact choices build legendary weeks.`,
    de: (c, s) => `Dieser Priorität-A-Erfolg bei "${c.title}" hallt durch das ganze Reich, ${s.name}. Starke Entscheidungen formen legendäre Wochen.`,
    tipEn: 'Take a breath and savor doing the hard thing.',
    tipDe: 'Atme durch und genieße es, das Schwere gemeistert zu haben.',
  },
  {
    id: 'good-09',
    tag: 'levelup',
    titleEn: 'Ascension Echoes',
    titleDe: 'Aufstieg des Helden',
    en: (c, s) => `Level ${s.level} unlocked right off "${c.title}"! Every quiet daily choice just crystallized into real power.`,
    de: (c, s) => `Level ${s.level} direkt durch "${c.title}" erreicht! Jede deiner täglichen Entscheidungen ist zu echter Stärke gereift.`,
    tipEn: 'Your future self is cheering right now.',
    tipDe: 'Dein zukünftiges Ich jubelt dir gerade zu.',
  },
  {
    id: 'good-10',
    tag: 'bosslow',
    titleEn: 'The Boss Wavers',
    titleDe: 'Der Boss wankt',
    en: (c) => `"${c.title}" pushed the raid foe to the brink! Stay sharp until your Resolve Day strike finishes the job.`,
    de: (c) => `"${c.title}" hat den Raid-Boss an den Rand der Niederlage gedrängt! Bleib dran bis zum finalen Schlag.`,
    tipEn: 'Don’t stop with victory in sight—press your advantage!',
    tipDe: 'Lass nicht nach, wenn der Sieg so nah ist!',
  },
  {
    id: 'good-11',
    tag: 'general',
    titleEn: 'Steady Hand',
    titleDe: 'Ruhige Hand',
    en: (c, s) => `Well struck on "${c.title}", ${s.name}. Great journeys aren’t won in leaps—they’re won by showing up right here.`,
    de: (c, s) => `Sauber erledigt bei "${c.title}", ${s.name}. Große Reisen werden nicht in Sprüngen gewonnen, sondern durch genau solche Schritte.`,
    tipEn: 'Action always quiets doubt.',
    tipDe: 'Handeln bringt jeden Zweifel zum Schweigen.',
  },
  {
    id: 'good-12',
    tag: 'general',
    titleEn: 'Promise Kept',
    titleDe: 'Wort gehalten',
    en: (c) => `You told yourself you would do "${c.title}", and then you actually did it. That self-trust is worth more than gold.`,
    de: (c) => `Du hast dir "${c.title}" vorgenommen und es durchgezogen. Dieses Vertrauen in dich selbst ist mehr wert als Gold.`,
    tipEn: 'Keep stacking proof of who you are.',
    tipDe: 'Sammle weiter Beweise für deine Stärke.',
  },
  {
    id: 'good-13',
    tag: 'general',
    titleEn: 'Quiet Mastery',
    titleDe: 'Stille Meisterschaft',
    en: (c) => `No fanfare needed for "${c.title}"—just pure execution. That’s how true masters sharpen their craft.`,
    de: (c) => `Kein großes Tamtam nötig bei "${c.title}"—nur reine Umsetzung. So schleifen wahre Meister ihr Können.`,
    tipEn: 'Mastery loves boredom and consistency.',
    tipDe: 'Meisterschaft entsteht durch Beständigkeit.',
  },
  {
    id: 'good-14',
    tag: 'general',
    titleEn: 'Arcane Alignment',
    titleDe: 'Magische Ordnung',
    en: (c, s) => `Each checkmark like "${c.title}" bends chaos into order, ${s.name}. Notice how much lighter your mind feels already.`,
    de: (c, s) => `Jedes Häkchen wie "${c.title}" verwandelt Chaos in Klarheit, ${s.name}. Spürst du, wie viel leichter dein Kopf wirkt?`,
    tipEn: 'Clarity follows action, rarely precedes it.',
    tipDe: 'Klarheit folgt der Tat, nicht umgekehrt.',
  },
  {
    id: 'good-15',
    tag: 'general',
    titleEn: 'The Pebble & the Mountain',
    titleDe: 'Kiesel und Berg',
    en: (c) => `Today "${c.title}" looked small on paper, yet carrying one stone daily moves entire mountains over a season.`,
    de: (c) => `"${c.title}" wirkt auf dem Papier klein, doch jeden Tag einen Stein zu tragen versetzt in einer Saison ganze Berge.`,
    tipEn: 'Never underestimate a single focused day.',
    tipDe: 'Unterschätze niemals die Kraft eines einzigen Tages.',
  },
  {
    id: 'good-16',
    tag: 'general',
    titleEn: 'Rune Etched',
    titleDe: 'Rune gemeißelt',
    en: (c) => `Consider "${c.title}" etched into today’s ledger. Procrastination knocked, and you closed the gate.`,
    de: (c) => `"${c.title}" ist im Buch des Tages verewigt. Die Aufschieberitis hat angeklopft, und du hast das Tor geschlossen.`,
    tipEn: 'One decisive motion breaks hours of hesitation.',
    tipDe: 'Eine klare Entscheidung durchbricht stundenlanges Zögern.',
  },
  {
    id: 'good-17',
    tag: 'general',
    titleEn: 'Armor Polished',
    titleDe: 'Rüstung poliert',
    en: (c, s) => `Your class banner gleams brighter after "${c.title}", ${s.name}. Discipline is the only shield that never cracks.`,
    de: (c, s) => `Dein Banner strahlt heller nach "${c.title}", ${s.name}. Disziplin ist der einzige Schild, der niemals zerbricht.`,
    tipEn: 'Consistency beats intensity every single month.',
    tipDe: 'Beständigkeit schlägt Intensität in jedem Monat.',
  },
  {
    id: 'good-18',
    tag: 'general',
    titleEn: 'Wind at Your Back',
    titleDe: 'Rückenwind',
    en: (c) => `Momentum is fickle until you earn it—and you just earned it with "${c.title}". Ride this wave while it’s warm!`,
    de: (c) => `Schwung muss man sich verdienen—und genau das hast du mit "${c.title}" getan. Reite diese Welle weiter!`,
    tipEn: 'Strike the next small win within five minutes if you can.',
    tipDe: 'Hol dir den nächsten kleinen Sieg, solange du im Fluss bist.',
  },
  {
    id: 'good-19',
    tag: 'general',
    titleEn: 'Watcher’s Salute',
    titleDe: 'Gruß des Weisen',
    en: (c, s) => `From my tower I see a thousand excuses every hour, ${s.name}. With "${c.title}", you chose none of them.`,
    de: (c, s) => `Von meinem Turm aus sehe ich stündlich tausend Ausreden, ${s.name}. Bei "${c.title}" hast du keine einzige gewählt.`,
    tipEn: 'Your integrity when nobody watches is your superpower.',
    tipDe: 'Was du tust, wenn niemand zusieht, formt dein Schicksal.',
  },
  {
    id: 'good-20',
    tag: 'general',
    titleEn: 'Seed Watered',
    titleDe: 'Saat gegossen',
    en: (c) => `You watered "${c.title}" again today. You don’t dig up a seed to check its roots—you simply keep tending it.`,
    de: (c) => `Du hast "${c.title}" heute wieder gegossen. Man gräbt Samen nicht aus—man pflegt sie einfach geduldig weiter.`,
    tipEn: 'Trust the invisible growth happening underneath.',
    tipDe: 'Vertraue dem unsichtbaren Wachstum unter der Oberfläche.',
  },
  {
    id: 'good-21',
    tag: 'general',
    titleEn: 'Battle Rhythm',
    titleDe: 'Kampfrhythmus',
    en: (c) => `"${c.title}" locked right into place. When rhythm takes over willpower, hard habits feel natural.`,
    de: (c) => `"${c.title}" sitzt perfekt im Takt. Wenn Rhythmus die Willenskraft ablöst, fühlt sich Disziplin leicht an.`,
    tipEn: 'Anchor habits to routines you already do.',
    tipDe: 'Verknüpfe Gewohnheiten mit festen Tagesankern.',
  },
  {
    id: 'good-22',
    tag: 'general',
    titleEn: 'Torchbearer',
    titleDe: 'Fackelträger',
    en: (c, s) => `One more spark on "${c.title}", ${s.name}. Even on ordinary Tuesdays, champions sharpen their edge.`,
    de: (c, s) => `Noch ein Funke bei "${c.title}", ${s.name}. Auch an ganz normalen Tagen schleifen Champions ihre Klinge.`,
    tipEn: 'Ordinary days make extraordinary years.',
    tipDe: 'Gewöhnliche Tage erschaffen außergewöhnliche Jahre.',
  },
  {
    id: 'good-23',
    tag: 'general',
    titleEn: 'Echoes of Grit',
    titleDe: 'Spuren der Ausdauer',
    en: (c) => `Check off "${c.title}" with pride. Motivation comes and goes like weather, yet you built your own roof.`,
    de: (c) => `Hake "${c.title}" mit Stolz ab. Motivation kommt und geht wie das Wetter—du aber hast dir ein festes Dach gebaut.`,
    tipEn: 'Show up regardless of mood; mood follows motion.',
    tipDe: 'Handle unabhängig von der Laune—Stimmung folgt Bewegung.',
  },
  {
    id: 'good-24',
    tag: 'general',
    titleEn: 'Gold in the Ledger',
    titleDe: 'Gold im Tagebuch',
    en: (c) => `Completing "${c.title}" didn’t just earn coins—it bought peace of mind for the rest of your day.`,
    de: (c) => `Mit "${c.title}" hast du nicht nur Gold verdient, sondern dir auch echten inneren Frieden für heute gesichert.`,
    tipEn: 'Nothing beats the calm of earned rest.',
    tipDe: 'Nichts schlägt das Gefühl wohlverdienter Ruhe.',
  },
  {
    id: 'good-25',
    tag: 'general',
    titleEn: 'Pathfinder’s Step',
    titleDe: 'Schritt des Pfadfinders',
    en: (c, s) => `Forward again via "${c.title}", ${s.name}. Notice that nobody had to force you—you chose your own standard.`,
    de: (c, s) => `Wieder ein Schritt vorwärts durch "${c.title}", ${s.name}. Niemand musste dich zwingen—du setzt deinen eigenen Maßstab.`,
    tipEn: 'Self-respect is earned in moments just like this.',
    tipDe: 'Selbstachtung entsteht genau in solchen Momenten.',
  },
  {
    id: 'good-26',
    tag: 'general',
    titleEn: 'Sharp Focus',
    titleDe: 'Messerscharfer Fokus',
    en: (c) => `Distractions scattered the moment you tackled "${c.title}". Stay deliberate—nothing can rattle a focused mind.`,
    de: (c) => `Ablenkungen sind zerstoben, sobald du "${c.title}" angepackt hast. Ein klarer Geist lässt sich nicht erschüttern.`,
    tipEn: 'Protect your attention like dragon treasure.',
    tipDe: 'Hüte deine Aufmerksamkeit wie einen Drachenschatz.',
  },
  {
    id: 'good-27',
    tag: 'general',
    titleEn: 'Iron Resolve',
    titleDe: 'Eiserner Wille',
    en: (c) => `"${c.title}" is done, and the Raid Boss just felt the tremor. Every habit tick is a sword swung for your future.`,
    de: (c) => `"${c.title}" ist erledigt, und der Raid-Boss hat das Beben gespürt. Jedes Häkchen ist ein Hieb für deine Zukunft.`,
    tipEn: 'End the day strong so the boss never recovers.',
    tipDe: 'Schließe den Tag stark ab, damit der Boss nicht heilt.',
  },
  {
    id: 'good-28',
    tag: 'general',
    titleEn: 'Starlight Craft',
    titleDe: 'Sternenwerk',
    en: (c, s) => `Another star pinned to your sky with "${c.title}", ${s.name}. Look back a month from now—you won’t recognize your limits.`,
    de: (c, s) => `Ein weiterer Stern an deinem Himmel durch "${c.title}", ${s.name}. In einem Monat wirst du deine alten Grenzen kaum wiedererkennen.`,
    tipEn: 'Zoom out—you’re playing the long game beautifully.',
    tipDe: 'Du spielst das lange Spiel großartig.',
  },
  {
    id: 'good-29',
    tag: 'general',
    titleEn: 'Shields Up',
    titleDe: 'Schilde hoch',
    en: (c) => `By finishing "${c.title}" now, you spared tonight’s self from stress and HP loss. Wise tactics, adventurer.`,
    de: (c) => `Indem du "${c.title}" jetzt erledigt hast, ersparst du dir heute Abend Stress und HP-Verlust. Kluge Taktik!`,
    tipEn: 'Future-you says thank you.',
    tipDe: 'Dein Zukunfts-Ich sagt Danke.',
  },
  {
    id: 'good-30',
    tag: 'general',
    titleEn: 'Hearthfire Warmth',
    titleDe: 'Wärme des Herdes',
    en: (c) => `"${c.title}" checked! Discipline isn’t a cage—it’s the key that unlocks your guilt-free freedom.`,
    de: (c) => `"${c.title}" abgehakt! Disziplin ist kein Käfig—sie ist der Schlüssel zu schuldfreier Freiheit.`,
    tipEn: 'Enjoy your rewards cleanly after honest work.',
    tipDe: 'Genieße deine Belohnungen nach ehrlicher Arbeit.',
  },
  {
    id: 'good-31',
    tag: 'general',
    titleEn: 'Unshaken Pace',
    titleDe: 'Gleichmäßiger Schritt',
    en: (c, s) => `Step by step on "${c.title}", ${s.name}. Speed fades, frenzy burns out, but steady pacing conquers continents.`,
    de: (c, s) => `Schritt für Schritt bei "${c.title}", ${s.name}. Hektik brennt aus, doch ruhiges Tempo erobert Kontinente.`,
    tipEn: 'Keep the bar sustainable and the aim high.',
    tipDe: 'Halte das Tempo nachhaltig und dein Ziel hoch.',
  },
  {
    id: 'good-32',
    tag: 'general',
    titleEn: 'Guildmaster’s Nod',
    titleDe: 'Anerkennendes Nicken',
    en: (c) => `Clean form on "${c.title}". Most people wait for perfection before moving; you moved first and let excellence catch up.`,
    de: (c) => `Saubere Form bei "${c.title}". Viele warten auf den perfekten Moment; du hast gehandelt und lässt Perfektion nachziehen.`,
    tipEn: 'Done today always beats perfect someday.',
    tipDe: 'Heute erledigt schlägt immer irgendwann perfekt.',
  },
];

const SLIP_TEMPLATES: SpeechTemplate[] = [
  {
    id: 'slip-01',
    titleEn: 'Still Standing',
    titleDe: 'Du stehst noch',
    en: (c, s) => `A slip on "${c.title}" stings, ${s.name}, yet notice you logged it honestly. Honesty is the compass that brings every traveler home.`,
    de: (c, s) => `Ein Ausrutscher bei "${c.title}" schmerzt, ${s.name}—doch du hast ihn ehrlich erfasst. Ehrlichkeit ist der Kompass, der dich wieder auf Kurs bringt.`,
    tipEn: 'Drink a glass of water right now and reset the next hour.',
    tipDe: 'Trink jetzt ein Glas Wasser und starte die nächste Stunde neu.',
  },
  {
    id: 'slip-02',
    titleEn: 'One Stumble Isn’t the Fall',
    titleDe: 'Ein Stolpern ist kein Sturz',
    en: (c) => `You gave into "${c.title}" once—don’t hand over the rest of your day along with it. Let this single slip end right here.`,
    de: (c) => `Du bist bei "${c.title}" einmal schwach geworden—schenk dem Rest des Tages nicht gleich mit hinterher. Hier ist sofort Schluss mit der Abwärtsspirale.`,
    tipEn: 'Win the very next small choice within 10 minutes.',
    tipDe: 'Gewinne direkt die nächste kleine Entscheidung in 10 Minuten.',
  },
  {
    id: 'slip-03',
    titleEn: 'Data, Not Defeat',
    titleDe: 'Erkenntnis statt Niederlage',
    en: (c) => `"${c.title}" caught you off guard today. Ask softly: was it stress, boredom, or fatigue? Knowing the trigger disarms it tomorrow.`,
    de: (c) => `"${c.title}" hat dich heute erwischt. Frag dich ruhig: War es Stress, Langeweile oder Müdigkeit? Wer den Auslöser kennt, entschärft ihn morgen.`,
    tipEn: 'Spot the trigger without judging yourself.',
    tipDe: 'Erkenne den Auslöser, ohne dich selbst zu verurteilen.',
  },
  {
    id: 'slip-04',
    titleEn: 'Keep the Armor On',
    titleDe: 'Rüstung anbehalten',
    en: (c, s) => `Even seasoned knights take a bruise, ${s.name}. "${c.title}" took a few HP and fed the boss a scrap—now strike back with one good habit!`,
    de: (c, s) => `Selbst erfahrene Ritter stecken Treffer ein, ${s.name}. "${c.title}" hat etwas HP gekostet—schlag jetzt sofort mit einer guten Gewohnheit zurück!`,
    tipEn: 'Turn this slip into fuel for one positive action today.',
    tipDe: 'Verwandle diesen Rückschlag in Antrieb für eine gute Tat heute.',
  },
  {
    id: 'slip-05',
    titleEn: 'Never Twice in a Row',
    titleDe: 'Niemals zweimal hintereinander',
    en: (c) => `My oldest rule for "${c.title}": missing once is human; rebounding immediately is heroic. Let’s bounce back stronger right now.`,
    de: (c) => `Meine wichtigste Regel bei "${c.title}": Einmal straucheln ist menschlich; direkt zurückzukommen ist heldenhaft. Steh gleich wieder auf.`,
    tipEn: 'Step away from the trigger environment for 5 minutes.',
    tipDe: 'Wechsle für 5 Minuten kurz den Raum oder die Umgebung.',
  },
  {
    id: 'slip-06',
    titleEn: 'Ash to Ember',
    titleDe: 'Aus Asche wird Glut',
    en: (c) => `Shame never cured "${c.title}", my friend—calm course-correction does. Wipe the slate clean and keep moving forward.`,
    de: (c) => `Scham hat noch nie bei "${c.title}" geholfen, ruhiges Gegensteuern schon. Wisch den Staub ab und geh weiter voran.`,
    tipEn: 'Treat yourself like a companion you’re rooting for.',
    tipDe: 'Behandle dich wie einen Gefährten, den du anfeuerst.',
  },
  {
    id: 'slip-07',
    titleEn: 'Salvage the Day',
    titleDe: 'Den Tag retten',
    en: (c, s) => `A dent in your shield from "${c.title}" doesn’t erase the rest of today, ${s.name}. Plenty of daylight remains to win the evening.`,
    de: (c, s) => `Eine Delle im Schild durch "${c.title}" löscht nicht den ganzen Tag, ${s.name}. Es bleibt noch genug Zeit, den Abend zu gewinnen.`,
    tipEn: 'Knock out one easy To-Do or habit to flip the script.',
    tipDe: 'Erledige eine leichte Aufgabe, um das Ruder sofort herumzureißen.',
  },
  {
    id: 'slip-08',
    titleEn: 'Guard the Gate Later',
    titleDe: 'Das Tor besser sichern',
    en: (c) => `Why did "${c.title}" sneak past? Usually the gate was just left too close. Add one tiny bit of friction before tomorrow.`,
    de: (c) => `Warum konnte "${c.title}" durchschlüpfen? Meist war die Hürde einfach zu niedrig. Bau dir morgen eine kleine Barriere davor.`,
    tipEn: 'Change your surroundings so the right choice is easiest.',
    tipDe: 'Gestalte dein Umfeld so, dass die gute Wahl am leichtesten fällt.',
  },
  {
    id: 'slip-09',
    titleEn: 'Breath Before Next Step',
    titleDe: 'Ein Atemzug vor dem nächsten Schritt',
    en: (c) => `Slow down for ten seconds after "${c.title}". Your nervous system wants comfort; give it a real breath instead of another slip.`,
    de: (c) => `Atme nach "${c.title}" zehn Sekunden lang ruhig durch. Dein Kopf sucht Entlastung—gib ihm echte Ruhe statt eines weiteren Fehlers.`,
    tipEn: 'Three deep breaths reset impulse loops faster than guilt.',
    tipDe: 'Drei tiefe Atemzüge stoppen Impulsschleifen schneller als Schuldgefühle.',
  },
  {
    id: 'slip-10',
    titleEn: 'Courage to Own It',
    titleDe: 'Mut zur Ehrlichkeit',
    en: (c, s) => `Most people hide their slips in the dark, ${s.name}. Recording "${c.title}" takes courage—and that courage always wins long-term.`,
    de: (c, s) => `Viele verdrängen ihre Rückfälle, ${s.name}. "${c.title}" ehrlich festzuhalten zeigt Mut—und genau dieser Mut siegt auf Dauer.`,
    tipEn: 'Keep logging faithfully; awareness is half the victory.',
    tipDe: 'Bleib ehrlich beim Tracken—Klarheit ist der halbe Sieg.',
  },
  {
    id: 'slip-11',
    titleEn: 'The Boss Smirked—Temporarily',
    titleDe: 'Der Boss grinst—nur kurz',
    en: (c) => `"${c.title}" gave our raid foe a brief spark, yes—so let’s answer with a counter-strike tonight and wipe that grin away!`,
    de: (c) => `"${c.title}" hat dem Boss kurz Kraft gegeben—also kontern wir heute noch mit einer guten Quest und wischen ihm das Grinsen weg!`,
    tipEn: 'Every completed habit hits back harder than a slip heals.',
    tipDe: 'Jede erledigte Gewohnheit trifft härter, als ein Ausrutscher heilt.',
  },
  {
    id: 'slip-12',
    titleEn: 'Kindness + Grit',
    titleDe: 'Güte und Biss',
    en: (c) => `Be gentle about "${c.title}", and firm about your next hour. You don’t need a flawless past to forge a mighty tomorrow.`,
    de: (c) => `Sei nachsichtig wegen "${c.title}", aber bestimmt für die nächste Stunde. Du brauchst keine makellose Vergangenheit für ein starkes Morgen.`,
    tipEn: 'Pick one healthy replacement action for the rest of today.',
    tipDe: 'Wähle eine kleine positive Ersatzhandlung für heute.',
  },
  {
    id: 'slip-13',
    titleEn: 'Streaks Can Be Rebuilt',
    titleDe: 'Serien lassen sich neu schmieden',
    en: (c, s) => `A streak number on "${c.title}" is just ink, ${s.name}—every lesson you already learned stays forged inside you.`,
    de: (c, s) => `Eine Zahl bei "${c.title}" ist nur Tinte, ${s.name}—alles, was du bisher trainiert hast, bleibt fest in dir gespeichert.`,
    tipEn: 'Day 1 of a wiser streak begins right this minute.',
    tipDe: 'Tag 1 einer noch klügeren Serie startet genau jetzt.',
  },
  {
    id: 'slip-14',
    titleEn: 'Check Your Fuel',
    titleDe: 'Energie prüfen',
    en: (c) => `When "${c.title}" hits, check the basics: are you hungry, tired, or overwhelmed? Fix the root instead of fighting shadows.`,
    de: (c) => `Wenn "${c.title}" passiert, prüf die Basis: Bist du hungrig, müde oder überlastet? Pflege die Ursache statt gegen Schatten zu kämpfen.`,
    tipEn: 'Nourish, rest, or step outside for fresh air.',
    tipDe: 'Iss etwas Ordentliches, ruh kurz aus oder schnapp frische Luft.',
  },
  {
    id: 'slip-15',
    titleEn: 'No "What the Hell" Effect',
    titleDe: 'Kein „Jetzt ist auch egal“',
    en: (c) => `Dropping one coin doesn’t mean throwing away your whole purse, traveler. "${c.title}" stays isolated right here.`,
    de: (c) => `Wenn eine Münze fällt, wirft man nicht den ganzen Goldbeutel weg. "${c.title}" bleibt ein einzelner Moment, nicht dein ganzer Tag.`,
    tipEn: 'Draw a clean line right at this minute.',
    tipDe: 'Zieh genau in dieser Minute einen klaren Schlussstrich.',
  },
  {
    id: 'slip-16',
    titleEn: 'Pivot Immediately',
    titleDe: 'Sofort umsteuern',
    en: (c, s) => `What’s the smallest helpful move available right now after "${c.title}", ${s.name}? Do just 60 seconds of it to reclaim control.`,
    de: (c, s) => `Was ist jetzt direkt der kleinste hilfreiche Schritt nach "${c.title}", ${s.name}? Mach nur 60 Sekunden davon, um das Steuer zurückzuholen.`,
    tipEn: 'Momentum shifts the moment you take one deliberate action.',
    tipDe: 'Der Wind dreht sich in dem Moment, in dem du aktiv wirst.',
  },
  {
    id: 'slip-17',
    titleEn: 'Seasoned Navigator',
    titleDe: 'Erfahrener Navigator',
    en: (c) => `Even the finest ships drift off course in rough wind. "${c.title}" is just a wave—adjust the rudder and sail on.`,
    de: (c) => `Selbst die besten Schiffe driften bei Gegenwind kurz ab. "${c.title}" ist nur eine Welle—Ruder korrigieren und weitersegeln.`,
    tipEn: 'A 1-degree turn right now changes miles ahead.',
    tipDe: 'Ein Grad Kurskorrektur jetzt verändert Meilen vor dir.',
  },
  {
    id: 'slip-18',
    titleEn: 'Tomorrow’s Blueprint',
    titleDe: 'Plan für morgen',
    en: (c) => `Let "${c.title}" leave behind one useful note for tomorrow’s battle plan. Fall once, learn once, upgrade your defense.`,
    de: (c) => `Lass aus "${c.title}" eine klare Notiz für deinen morgigen Plan entstehen. Einmal straucheln, einmal lernen, Abwehr verbessern.`,
    tipEn: 'Plan your evening safeguard before tired hours hit.',
    tipDe: 'Plane deinen Schutz schon bevor Müdigkeit einsetzt.',
  },
  {
    id: 'slip-19',
    titleEn: 'You Still Outnumber It',
    titleDe: 'Du bist in der Überzahl',
    en: (c, s) => `One slip on "${c.title}" cannot erase all the quests you’ve conquered, ${s.name}. Keep your head high and finish today decently.`,
    de: (c, s) => `Ein Ausrutscher bei "${c.title}" löscht keine deiner bisherigen Erfolge aus, ${s.name}. Kopf hoch und den Tag würdig fortsetzen.`,
    tipEn: 'Decent recovery days still compound into victory.',
    tipDe: 'Auch ein stark geretteter Tag zählt langfristig voll.',
  },
  {
    id: 'slip-20',
    titleEn: 'Merlin Has Your Back',
    titleDe: 'Merlin steht hinter dir',
    en: (c) => `I didn’t stay in your tower only for easy days. After "${c.title}", I’m still cheering just as loudly for your comeback.`,
    de: (c) => `Ich stehe nicht nur an leichten Tagen an deiner Seite. Auch nach "${c.title}" feiere ich dein direktes Comeback genauso laut.`,
    tipEn: 'Take one calm step back toward your goals.',
    tipDe: 'Mach jetzt einen ruhigen Schritt zurück zu deinen Zielen.',
  },
];

function getTimeSlotNow(): 'morning' | 'day' | 'evening' {
  const hr = new Date().getHours();
  if (hr < 12) return 'morning';
  if (hr < 18) return 'day';
  return 'evening';
}

export function generateMerlinSpeech(
  s: HeroSave,
  kind: 'good-habit' | 'bad-habit-slip',
  ctx: SpeechCtx
): MerlinSpeech {
  const lang = s.language === 'de' ? 'de' : 'en';
  const pool = kind === 'good-habit' ? GOOD_TEMPLATES : SLIP_TEMPLATES;
  const prefix = kind === 'good-habit' ? 'good-' : 'slip-';

  if (!Array.isArray(s.merlinSeenQuotes)) {
    s.merlinSeenQuotes = [];
  }

  let seenSet = new Set(s.merlinSeenQuotes);
  let unseen = pool.filter((t) => !seenSet.has(t.id));

  // If every quote in this bucket was shown, reset only this bucket's tracking
  if (unseen.length === 0) {
    s.merlinSeenQuotes = s.merlinSeenQuotes.filter((id) => !id.startsWith(prefix));
    seenSet = new Set(s.merlinSeenQuotes);
    unseen = [...pool];
  }

  const timeNow = getTimeSlotNow();
  const boss = getBossForWins(s.bossRotationIndex ?? s.bossWins);
  const effectiveCtx: SpeechCtx = { ...ctx, bossName: ctx.bossName || boss.name };

  // Prefer contextually fitting unseen quotes first, otherwise pick randomly among unseen
  let candidates = unseen;
  if (kind === 'good-habit') {
    const preferred: SpeechTemplate[] = [];
    if (ctx.leveledUp) {
      preferred.push(...unseen.filter((t) => t.tag === 'levelup'));
    }
    if ((ctx.bossHpAfter ?? 999) > 0 && (ctx.bossHpAfter ?? 999) <= 55) {
      preferred.push(...unseen.filter((t) => t.tag === 'bosslow'));
    }
    if ((ctx.streak ?? 0) >= 3) {
      preferred.push(...unseen.filter((t) => t.tag === 'streak'));
    }
    if (ctx.priority === 'A') {
      preferred.push(...unseen.filter((t) => t.tag === 'priorityA'));
    }
    if (timeNow === 'morning') {
      preferred.push(...unseen.filter((t) => t.tag === 'morning'));
    } else if (timeNow === 'evening') {
      preferred.push(...unseen.filter((t) => t.tag === 'evening'));
    }
    if (preferred.length > 0) {
      candidates = preferred;
    }
  }

  const chosen = candidates[Math.floor(Math.random() * candidates.length)];
  s.merlinSeenQuotes.push(chosen.id);

  return {
    quoteId: chosen.id,
    kind,
    title: lang === 'de' ? chosen.titleDe : chosen.titleEn,
    text: lang === 'de' ? chosen.de(effectiveCtx, s) : chosen.en(effectiveCtx, s),
    tip: lang === 'de' ? chosen.tipDe : chosen.tipEn,
  };
}
