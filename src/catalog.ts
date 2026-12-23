import type { CatalogEntry, Mashbill } from './types.ts'

/**
 * Published entries are recipes a distillery has stated.
 * Reported entries are estimates in circulation, and the app keeps them labeled.
 * Where those estimates disagree, the mashbill is left blank.
 *
 * Grain order on the constants below is corn, rye, wheat, malted barley.
 */

const bill = (corn: number, rye: number, wheat: number, barley: number): Mashbill => ({
  corn,
  rye,
  wheat,
  barley,
})

const FR_HIGH = bill(60, 35, 0, 5)
const FR_LOW = bill(75, 20, 0, 5)
const MAKERS = bill(70, 0, 16, 14)
const BROWN_FORMAN = bill(72, 18, 0, 10)
const WOODFORD_RYE = bill(33, 53, 0, 14)
const WILD_TURKEY = bill(75, 13, 0, 12)
const HH_BOURBON = bill(78, 10, 0, 12)
const HH_WHEAT = bill(68, 0, 20, 12)
const HH_RYE = bill(35, 51, 0, 14)
const JACK = bill(80, 8, 0, 12)
const JACK_RYE = bill(18, 70, 0, 12)
const DICKEL = bill(84, 8, 0, 8)
const BULLEIT = bill(68, 28, 0, 4)
const RYE_95 = bill(0, 95, 0, 5)
const NEW_RIFF = bill(65, 30, 0, 5)
const NEW_RIFF_RYE = bill(0, 100, 0, 0)
const TRAIL_RYE_BOURBON = bill(64, 24, 0, 12)
const TRAIL_WHEAT = bill(64, 0, 24, 12)
const TRAIL_RYE = bill(33, 56, 0, 11)
const GARRISON = bill(74, 0, 15, 11)
const FREY = bill(66.8, 11.4, 10, 11.8)
const MGP_21 = bill(75, 21, 0, 4)
const MGP_36 = bill(60, 36, 0, 4)
const MGP_51 = bill(45, 51, 0, 4)
const BT_LOW = bill(75, 10, 0, 15)
const BT_HIGH = bill(74, 12, 0, 14)
const BT_WHEAT = bill(70, 0, 16, 14)
const HEIGOLD = bill(70, 25, 0, 5)
const ALL_RYE = bill(0, 100, 0, 0)

const BT_LOW_NOTE =
  'Estimate only. Buffalo Trace has not published this low-rye bill. The figure in circulation is about 75% corn, 10% rye, 15% malted barley.'
const BT_HIGH_NOTE =
  'Estimate only. Buffalo Trace has not published this higher-rye bill. The figure in circulation is about 74% corn, 12% rye, 14% malted barley.'
const BT_WHEAT_NOTE =
  'Estimate only. Buffalo Trace has not published the wheated bill. The figure in circulation is about 70% corn, 16% wheat, 14% malted barley.'
const BEAM_NOTE =
  'Mashbill is not published, and the usual estimates do not agree, so nothing is filled in.'
const UNDISCLOSED = 'Mashbill is not published.'

function entry(
  id: string,
  name: string,
  producer: string,
  style: CatalogEntry['style'],
  proof: number | null,
  mashbill: Mashbill | null,
  disclosure: CatalogEntry['disclosure'],
  note: string,
  aliases: string[] = [],
): CatalogEntry {
  return { id, name, producer, style, proof, mashbill, disclosure, note, aliases }
}

export const CATALOG: CatalogEntry[] = [
  entry('makers-mark', "Maker's Mark", "Maker's Mark", 'bourbon', 90, MAKERS, 'published', '70% corn, 16% wheat, 14% malted barley.', ['makers mark', 'wheated']),
  entry('makers-46', "Maker's Mark 46", "Maker's Mark", 'bourbon', 94, MAKERS, 'published', 'Same mashbill as Maker\'s Mark. 94 proof.', ['makers 46']),
  entry('makers-101', "Maker's Mark 101", "Maker's Mark", 'bourbon', 101, MAKERS, 'published', 'Same mashbill as Maker\'s Mark.', ['makers 101']),
  entry('makers-cask', "Maker's Mark Cask Strength", "Maker's Mark", 'bourbon', null, MAKERS, 'published', 'Same mashbill. Enter the proof from your bottle.', ['makers cask']),

  entry('woodford', 'Woodford Reserve', 'Woodford Reserve', 'bourbon', 90.4, BROWN_FORMAN, 'published', '72% corn, 18% rye, 10% malted barley. Same bill as Old Forester.', ['woodford distillers select']),
  entry('woodford-double-oaked', 'Woodford Reserve Double Oaked', 'Woodford Reserve', 'bourbon', 90.4, BROWN_FORMAN, 'published', 'Same mashbill as Woodford Reserve.', ['double oaked']),
  entry('woodford-rye', 'Woodford Reserve Rye', 'Woodford Reserve', 'rye', 90.4, WOODFORD_RYE, 'published', '53% rye, 33% corn, 14% malted barley.'),

  entry('of-86', 'Old Forester 86', 'Old Forester', 'bourbon', 86, BROWN_FORMAN, 'published', 'Same 72/18/10 bill as Woodford Reserve.', ['old forester signature 86']),
  entry('of-100', 'Old Forester 100', 'Old Forester', 'bourbon', 100, BROWN_FORMAN, 'published', 'Same 72/18/10 bill as Woodford Reserve.', ['signature', 'old forester 100 proof']),
  entry('of-1870', 'Old Forester 1870 Original Batch', 'Old Forester', 'bourbon', 90, BROWN_FORMAN, 'published', 'Same 72/18/10 bill as Woodford Reserve.'),
  entry('of-1897', 'Old Forester 1897 Bottled in Bond', 'Old Forester', 'bourbon', 100, BROWN_FORMAN, 'published', 'Same 72/18/10 bill as Woodford Reserve.', ['bib']),
  entry('of-1910', 'Old Forester 1910', 'Old Forester', 'bourbon', 93, BROWN_FORMAN, 'published', 'Same 72/18/10 bill as Woodford Reserve.'),
  entry('of-1920', 'Old Forester 1920', 'Old Forester', 'bourbon', 115, BROWN_FORMAN, 'published', 'Same 72/18/10 bill as Woodford Reserve.', ['prohibition style']),
  entry('of-statesman', 'Old Forester Statesman', 'Old Forester', 'bourbon', 95, BROWN_FORMAN, 'published', 'Same 72/18/10 bill as Woodford Reserve.'),
  entry('of-birthday', 'Old Forester Birthday Bourbon', 'Old Forester', 'bourbon', null, BROWN_FORMAN, 'published', 'Same mashbill. Proof changes with the release.'),
  entry('of-single-barrel', 'Old Forester Single Barrel', 'Old Forester', 'bourbon', null, BROWN_FORMAN, 'published', 'Same mashbill. Enter the proof from your bottle.'),

  entry('wt-101', 'Wild Turkey 101', 'Wild Turkey', 'bourbon', 101, WILD_TURKEY, 'published', '75% corn, 13% rye, 12% malted barley.', ['wt 101']),
  entry('wt-81', 'Wild Turkey 81', 'Wild Turkey', 'bourbon', 81, WILD_TURKEY, 'published', 'Same mashbill as Wild Turkey 101.', ['wt 81']),
  entry('wt-rare-breed', 'Wild Turkey Rare Breed', 'Wild Turkey', 'bourbon', null, WILD_TURKEY, 'published', 'Same mashbill. Barrel proof changes by batch.', ['rare breed bourbon']),
  entry('wt-kentucky-spirit', 'Wild Turkey Kentucky Spirit', 'Wild Turkey', 'bourbon', 101, WILD_TURKEY, 'published', 'Same mashbill as Wild Turkey 101.'),
  entry('wt-longbranch', 'Wild Turkey Longbranch', 'Wild Turkey', 'bourbon', 86, WILD_TURKEY, 'published', 'Same mashbill as Wild Turkey 101.'),
  entry('rr-10', "Russell's Reserve 10 Year", 'Wild Turkey', 'bourbon', 90, WILD_TURKEY, 'published', 'Same mashbill as Wild Turkey 101.', ['russells reserve 10']),
  entry('rr-sib', "Russell's Reserve Single Barrel", 'Wild Turkey', 'bourbon', 110, WILD_TURKEY, 'published', 'Same mashbill as Wild Turkey 101.', ['russells single barrel bourbon']),
  entry('wt-101-rye', 'Wild Turkey 101 Rye', 'Wild Turkey', 'rye', 101, null, 'undisclosed', 'The rye mashbill is not published.', ['wt 101 rye']),
  entry('wt-rare-breed-rye', 'Wild Turkey Rare Breed Rye', 'Wild Turkey', 'rye', null, null, 'undisclosed', 'The rye mashbill is not published. Enter the proof from your bottle.'),
  entry('rr-rye', "Russell's Reserve 6 Year Rye", 'Wild Turkey', 'rye', 90, null, 'undisclosed', 'The rye mashbill is not published.', ['russells rye']),
  entry('rr-sib-rye', "Russell's Reserve Single Barrel Rye", 'Wild Turkey', 'rye', 104, null, 'undisclosed', 'Labeled 104 proof. The rye mashbill is not published.'),

  entry('elijah-craig-sb', 'Elijah Craig Small Batch', 'Heaven Hill', 'bourbon', 94, HH_BOURBON, 'published', 'Heaven Hill bourbon: 78% corn, 10% rye, 12% malted barley.'),
  entry('elijah-craig-toasted', 'Elijah Craig Toasted Barrel', 'Heaven Hill', 'bourbon', 94, HH_BOURBON, 'published', 'Heaven Hill bourbon bill.'),
  entry('elijah-craig-bp', 'Elijah Craig Barrel Proof', 'Heaven Hill', 'bourbon', null, HH_BOURBON, 'published', 'Heaven Hill bourbon bill. Enter the proof from your batch.'),
  entry('evan-black', 'Evan Williams Black Label', 'Heaven Hill', 'bourbon', 86, HH_BOURBON, 'published', 'Heaven Hill bourbon bill.'),
  entry('evan-bib', 'Evan Williams Bottled in Bond', 'Heaven Hill', 'bourbon', 100, HH_BOURBON, 'published', 'Heaven Hill bourbon bill.'),
  entry('evan-1783', 'Evan Williams 1783', 'Heaven Hill', 'bourbon', 90, HH_BOURBON, 'published', 'Heaven Hill bourbon bill.'),
  entry('mckenna-10', 'Henry McKenna 10 Year', 'Heaven Hill', 'bourbon', 100, HH_BOURBON, 'published', 'Bottled in bond. Heaven Hill bourbon bill.', ['mckenna bib']),
  entry('hh-bib', 'Heaven Hill Bottled-in-Bond', 'Heaven Hill', 'bourbon', 100, HH_BOURBON, 'published', 'Heaven Hill bourbon bill.'),
  entry('larceny', 'Larceny', 'Heaven Hill', 'bourbon', 92, HH_WHEAT, 'published', 'Wheated: 68% corn, 20% wheat, 12% malted barley.', ['wheated']),
  entry('larceny-bp', 'Larceny Barrel Proof', 'Heaven Hill', 'bourbon', null, HH_WHEAT, 'published', 'Heaven Hill wheated bill. Enter the proof from your batch.'),
  entry('old-fitzgerald', 'Old Fitzgerald', 'Heaven Hill', 'bourbon', null, HH_WHEAT, 'published', 'Heaven Hill wheated bill. Proof changes with the decanter series.', ['old fitz']),
  entry('rittenhouse', 'Rittenhouse Rye Bottled in Bond', 'Heaven Hill', 'rye', 100, HH_RYE, 'published', '51% rye, 35% corn, 14% malted barley.'),
  entry('pikesville', 'Pikesville Rye', 'Heaven Hill', 'rye', 110, HH_RYE, 'published', 'Same rye bill as Rittenhouse.'),
  entry('elijah-craig-rye', 'Elijah Craig Straight Rye', 'Heaven Hill', 'rye', 94, HH_RYE, 'published', 'Same rye bill as Rittenhouse.'),

  entry('fr-yellow', 'Four Roses Kentucky Straight Bourbon', 'Four Roses', 'bourbon', 80, null, 'undisclosed', 'Yellow Label is a blend of all ten recipes. The ratio is not published.', ['yellow label', 'four roses yellow']),
  entry('fr-small-batch', 'Four Roses Small Batch', 'Four Roses', 'bourbon', 90, null, 'undisclosed', 'A blend of four recipes. The ratio is not published.'),
  entry('fr-select', 'Four Roses Small Batch Select', 'Four Roses', 'bourbon', 104, null, 'undisclosed', 'A blend of six recipes. The ratio is not published.'),
  entry('fr-sib', 'Four Roses Single Barrel', 'Four Roses', 'bourbon', 100, FR_HIGH, 'published', 'The shelf single barrel is recipe OBSV: 60% corn, 35% rye, 5% malted barley.', ['obsv']),
  entry('fr-high', 'Four Roses high-rye recipe (OB)', 'Four Roses', 'bourbon', null, FR_HIGH, 'published', 'OBSV, OBSK, OBSO, OBSF, and OBSQ share this bill. The last letter is yeast. Enter your proof.', ['obsv', 'obsk', 'obso', 'obsf', 'obsq', 'high rye']),
  entry('fr-low', 'Four Roses low-rye recipe (OE)', 'Four Roses', 'bourbon', null, FR_LOW, 'published', 'OESV, OESK, OESO, OESF, and OESQ share this bill: 75% corn, 20% rye, 5% malted barley.', ['oesv', 'oesk', 'oeso', 'oesf', 'oesq', 'low rye']),

  entry('jd-old-no-7', "Jack Daniel's Old No. 7", "Jack Daniel's", 'tennessee', 80, JACK, 'published', '80% corn, 8% rye, 12% malted barley.', ['old no 7', 'black label']),
  entry('gentleman-jack', 'Gentleman Jack', "Jack Daniel's", 'tennessee', 80, JACK, 'published', "Same mashbill as Old No. 7."),
  entry('jd-sib', "Jack Daniel's Single Barrel Select", "Jack Daniel's", 'tennessee', 94, JACK, 'published', "Same mashbill as Old No. 7."),
  entry('jd-bonded', "Jack Daniel's Bonded", "Jack Daniel's", 'tennessee', 100, JACK, 'published', "Same mashbill as Old No. 7."),
  entry('jd-sib-bp', "Jack Daniel's Single Barrel Barrel Proof", "Jack Daniel's", 'tennessee', null, JACK, 'published', 'Same mashbill. Enter the proof from your barrel.'),
  entry('jd-rye', "Jack Daniel's Tennessee Rye", "Jack Daniel's", 'rye', 90, JACK_RYE, 'published', '70% rye, 18% corn, 12% malted barley.'),
  entry('jd-sib-rye', "Jack Daniel's Single Barrel Rye", "Jack Daniel's", 'rye', 94, JACK_RYE, 'published', 'Same rye bill as Jack Daniel\'s Tennessee Rye.'),

  entry('dickel-8', 'George Dickel No. 8', 'George Dickel', 'tennessee', 80, DICKEL, 'published', '84% corn, 8% rye, 8% malted barley.'),
  entry('dickel-12', 'George Dickel No. 12', 'George Dickel', 'tennessee', 90, DICKEL, 'published', 'Same mashbill as Dickel No. 8.'),
  entry('dickel-bib', 'George Dickel Bottled in Bond', 'George Dickel', 'tennessee', 100, DICKEL, 'published', 'Same mashbill as Dickel No. 8.'),
  entry('dickel-rye', 'George Dickel Rye', 'George Dickel', 'rye', 90, RYE_95, 'published', '95% rye, 5% malted barley.'),

  entry('bulleit', 'Bulleit Bourbon', 'Bulleit', 'bourbon', 90, BULLEIT, 'reported', 'Widely published as 68% corn, 28% rye, 4% malted barley. Kept as a reported bill.', ['bulleit frontier']),
  entry('bulleit-10', 'Bulleit Bourbon 10 Year', 'Bulleit', 'bourbon', 91.2, BULLEIT, 'reported', 'Same reported bill as Bulleit Bourbon.'),
  entry('bulleit-barrel', 'Bulleit Barrel Strength', 'Bulleit', 'bourbon', null, BULLEIT, 'reported', 'Same reported bill. Enter the proof from your bottle.'),
  entry('bulleit-rye', 'Bulleit Rye', 'Bulleit', 'rye', 90, RYE_95, 'published', '95% rye, 5% malted barley.'),

  entry('new-riff-bib', 'New Riff Bottled in Bond Bourbon', 'New Riff', 'bourbon', 100, NEW_RIFF, 'published', '65% corn, 30% rye, 5% malted barley.'),
  entry('new-riff-sib', 'New Riff Single Barrel Bourbon', 'New Riff', 'bourbon', null, NEW_RIFF, 'published', 'Same mashbill. Enter the proof from your barrel.'),
  entry('new-riff-rye', 'New Riff Bottled in Bond Rye', 'New Riff', 'rye', 100, NEW_RIFF_RYE, 'published', '95% rye and 5% malted rye. Both are rye, so this is stored as 100% rye.'),
  entry('new-riff-rye-sib', 'New Riff Single Barrel Rye', 'New Riff', 'rye', null, NEW_RIFF_RYE, 'published', 'Same 100% rye bill. Enter the proof from your barrel.'),

  entry('trail-high-rye', 'Wilderness Trail High-Rye Bourbon', 'Wilderness Trail', 'bourbon', 100, TRAIL_RYE_BOURBON, 'published', '64% corn, 24% rye, 12% malted barley. Bottled-in-bond is 100 proof; change it for a cask-strength barrel.'),
  entry('trail-wheated', 'Wilderness Trail Wheated Bourbon', 'Wilderness Trail', 'bourbon', 100, TRAIL_WHEAT, 'published', '64% corn, 24% wheat, 12% malted barley.'),
  entry('trail-rye', 'Wilderness Trail Straight Rye', 'Wilderness Trail', 'rye', null, TRAIL_RYE, 'published', '56% rye, 33% corn, 11% malted barley. Enter the proof from your bottle.'),

  entry('garrison-sb', 'Garrison Brothers Small Batch', 'Garrison Brothers', 'bourbon', 94, GARRISON, 'published', '74% corn, 15% wheat, 11% malted barley.'),
  entry('garrison-sib', 'Garrison Brothers Single Barrel', 'Garrison Brothers', 'bourbon', null, GARRISON, 'published', 'Same mashbill. Enter the proof from your barrel.'),
  entry('frey-four-grain', 'Frey Ranch Four Grain', 'Frey Ranch', 'bourbon', null, FREY, 'published', '66.8% corn, 11.4% rye, 10% wheat, 11.8% malted barley. Enter the proof from your bottle.'),
  entry('heigold', 'Rabbit Hole Heigold', 'Rabbit Hole', 'bourbon', 95, HEIGOLD, 'published', '70% corn, 25% malted rye, 5% malted barley. Malted rye is counted as rye.'),

  entry('mgp-21', 'MGP bourbon, 21% rye', 'MGP / Ross & Squibb', 'bourbon', null, MGP_21, 'published', 'Distillery recipe: 75% corn, 21% rye, 4% malted barley. Use this when the bottle prints it. Enter your proof.'),
  entry('mgp-36', 'MGP bourbon, 36% rye', 'MGP / Ross & Squibb', 'bourbon', null, MGP_36, 'published', 'Distillery recipe: 60% corn, 36% rye, 4% malted barley. Enter your proof.'),
  entry('mgp-95', 'MGP rye, 95% rye', 'MGP / Ross & Squibb', 'rye', null, RYE_95, 'published', 'Distillery recipe: 95% rye, 5% malted barley. Enter your proof.'),
  entry('mgp-51', 'MGP rye, 51% rye', 'MGP / Ross & Squibb', 'rye', null, MGP_51, 'published', 'Distillery recipe: 51% rye, 45% corn, 4% malted barley. Enter your proof.'),

  entry('bt', 'Buffalo Trace', 'Buffalo Trace', 'bourbon', 90, BT_LOW, 'reported', BT_LOW_NOTE),
  entry('eagle-rare', 'Eagle Rare 10 Year', 'Buffalo Trace', 'bourbon', 90, BT_LOW, 'reported', BT_LOW_NOTE, ['eagle rare']),
  entry('eht-sb', 'E.H. Taylor Small Batch', 'Buffalo Trace', 'bourbon', 100, BT_LOW, 'reported', BT_LOW_NOTE, ['colonel taylor', 'eht small batch']),
  entry('eht-sib', 'E.H. Taylor Single Barrel', 'Buffalo Trace', 'bourbon', 100, BT_LOW, 'reported', BT_LOW_NOTE, ['eht single barrel']),
  entry('stagg', 'Stagg', 'Buffalo Trace', 'bourbon', null, BT_LOW, 'reported', `${BT_LOW_NOTE} Enter the proof from your batch.`, ['stagg jr']),
  entry('blantons', "Blanton's Single Barrel", 'Buffalo Trace', 'bourbon', 93, BT_HIGH, 'reported', BT_HIGH_NOTE, ['blantons']),
  entry('elmer-t-lee', 'Elmer T. Lee', 'Buffalo Trace', 'bourbon', 90, BT_HIGH, 'reported', BT_HIGH_NOTE),
  entry('rock-hill', 'Rock Hill Farms', 'Buffalo Trace', 'bourbon', 100, BT_HIGH, 'reported', `${BT_HIGH_NOTE} Discontinued single barrel.`),
  entry('ancient-age', 'Ancient Age', 'Buffalo Trace', 'bourbon', 80, BT_HIGH, 'reported', BT_HIGH_NOTE),
  entry('weller-sr', 'W.L. Weller Special Reserve', 'Buffalo Trace', 'bourbon', 90, BT_WHEAT, 'reported', BT_WHEAT_NOTE, ['weller special reserve', 'wheated']),
  entry('weller-12', 'W.L. Weller 12 Year', 'Buffalo Trace', 'bourbon', 90, BT_WHEAT, 'reported', BT_WHEAT_NOTE, ['weller 12']),
  entry('weller-107', 'W.L. Weller Antique 107', 'Buffalo Trace', 'bourbon', 107, BT_WHEAT, 'reported', BT_WHEAT_NOTE, ['weller antique', 'o.w.a.']),
  entry('weller-fp', 'W.L. Weller Full Proof', 'Buffalo Trace', 'bourbon', 114, BT_WHEAT, 'reported', BT_WHEAT_NOTE, ['weller full proof']),
  entry('orvw-10', 'Old Rip Van Winkle 10 Year', 'Buffalo Trace', 'bourbon', 107, BT_WHEAT, 'reported', BT_WHEAT_NOTE, ['van winkle 10']),
  entry('pappy-15', 'Pappy Van Winkle 15 Year', 'Buffalo Trace', 'bourbon', 107, BT_WHEAT, 'reported', BT_WHEAT_NOTE),
  entry('pappy-20', 'Pappy Van Winkle 20 Year', 'Buffalo Trace', 'bourbon', 90.4, BT_WHEAT, 'reported', BT_WHEAT_NOTE),
  entry('pappy-23', 'Pappy Van Winkle 23 Year', 'Buffalo Trace', 'bourbon', 95.6, BT_WHEAT, 'reported', BT_WHEAT_NOTE),
  entry('eht-rye', 'E.H. Taylor Straight Rye', 'Buffalo Trace', 'rye', 100, null, 'undisclosed', UNDISCLOSED, ['colonel taylor rye']),
  entry('sazerac', 'Sazerac Rye', 'Buffalo Trace', 'rye', 90, null, 'undisclosed', UNDISCLOSED),
  entry('handy', 'Thomas H. Handy Rye', 'Buffalo Trace', 'rye', null, null, 'undisclosed', `${UNDISCLOSED} Enter the proof from your release.`),

  entry('angels-envy', "Angel's Envy Bourbon", "Angel's Envy", 'bourbon', 86.6, BROWN_FORMAN, 'reported', 'Often repeated as the 72/18/10 Brown-Forman bill. Angel\'s Envy has not confirmed it.'),

  entry('beam-white', 'Jim Beam White Label', 'Jim Beam', 'bourbon', 80, null, 'undisclosed', BEAM_NOTE, ['jim beam']),
  entry('beam-black', 'Jim Beam Black', 'Jim Beam', 'bourbon', 86, null, 'undisclosed', BEAM_NOTE),
  entry('knob-9', 'Knob Creek 9 Year', 'Jim Beam', 'bourbon', 100, null, 'undisclosed', BEAM_NOTE),
  entry('knob-12', 'Knob Creek 12 Year', 'Jim Beam', 'bourbon', 100, null, 'undisclosed', BEAM_NOTE),
  entry('knob-sib', 'Knob Creek Single Barrel', 'Jim Beam', 'bourbon', 120, null, 'undisclosed', `${BEAM_NOTE} The standard single barrel is 120 proof.`),
  entry('bookers', "Booker's", 'Jim Beam', 'bourbon', null, null, 'undisclosed', `${BEAM_NOTE} Enter the proof from your batch.`, ['bookers']),
  entry('bakers', "Baker's", 'Jim Beam', 'bourbon', 107, null, 'undisclosed', BEAM_NOTE, ['bakers']),
  entry('basil-hayden', 'Basil Hayden', 'Jim Beam', 'bourbon', 80, null, 'undisclosed', BEAM_NOTE),
  entry('ogd', 'Old Grand-Dad', 'Jim Beam', 'bourbon', 80, null, 'undisclosed', BEAM_NOTE),
  entry('ogd-bib', 'Old Grand-Dad Bonded', 'Jim Beam', 'bourbon', 100, null, 'undisclosed', BEAM_NOTE),
  entry('ogd-114', 'Old Grand-Dad 114', 'Jim Beam', 'bourbon', 114, null, 'undisclosed', BEAM_NOTE),

  entry('michters-bourbon', "Michter's US*1 Bourbon", "Michter's", 'bourbon', 91.4, null, 'undisclosed', UNDISCLOSED, ['michters us1']),
  entry('michters-rye', "Michter's US*1 Rye", "Michter's", 'rye', 84.8, null, 'undisclosed', UNDISCLOSED),
  entry('1792-sb', '1792 Small Batch', 'Barton 1792', 'bourbon', 93.7, null, 'undisclosed', 'Published estimates of this mashbill disagree, so it is left blank.'),
  entry('1792-bib', '1792 Bottled in Bond', 'Barton 1792', 'bourbon', 100, null, 'undisclosed', 'Mashbill estimates disagree, so nothing is filled in.'),
  entry('1792-fp', '1792 Full Proof', 'Barton 1792', 'bourbon', 125, null, 'undisclosed', 'Mashbill estimates disagree, so nothing is filled in.'),
  entry('whistlepig-10', 'WhistlePig 10 Year', 'WhistlePig', 'rye', 100, ALL_RYE, 'reported', 'Often described as 100% rye. The distillery blends are not listed here.'),
]

const byId = new Map(CATALOG.map((item) => [item.id, item]))

export function catalogById(id: string): CatalogEntry | undefined {
  return byId.get(id)
}

export type CatalogFilter = 'all' | 'known' | CatalogEntry['style']

function words(value: string): string[] {
  return value.toLowerCase().match(/[a-z0-9]+/g) ?? []
}

/** "grad" matches "grand": the typed word is the catalog word with one letter left out. */
function oneLetterShort(token: string, word: string): boolean {
  if (token.length < 3 || token.length + 1 !== word.length) return false
  let skipped = false
  let index = 0
  for (const char of word) {
    if (token[index] === char) {
      index += 1
    } else if (skipped) {
      return false
    } else {
      skipped = true
    }
  }
  return index === token.length
}

function wordMatches(token: string, word: string): boolean {
  return word.startsWith(token) || oneLetterShort(token, word)
}

export function searchCatalog(query: string, filter: CatalogFilter): CatalogEntry[] {
  const tokens = words(query)
  return CATALOG.filter((item) => {
    if (filter === 'known' && !item.mashbill) return false
    if (filter !== 'all' && filter !== 'known' && item.style !== filter) return false
    if (tokens.length === 0) return true
    const haystack = words([item.name, item.producer, item.style, ...item.aliases].join(' '))
    return tokens.every((token) => haystack.some((word) => wordMatches(token, word)))
  }).sort((a, b) => a.producer.localeCompare(b.producer) || a.name.localeCompare(b.name))
}
