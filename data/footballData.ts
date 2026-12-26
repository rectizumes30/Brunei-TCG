export const CARD_BRANDS = ['Topps', 'Panini', 'Futera', 'Leaf', 'Upper Deck', 'Kayou', 'Adrenalyn XL', 'Other'] as const;

export const CARD_RARITIES = [
  'Base',
  'Insert / Foil / Holo',
  'Numbered',
  'Autograph / Patch',
  'Graded (PSA / BGS / SGC)',
] as const;

export const CARD_CONDITIONS = ['Mint / Pack Fresh', 'Near Mint', 'Lightly Played', 'Played'] as const;

export const BRUNEI_BANKS = [
  'BIBD / Baiduri / Cash',
  'BIBD & Cash',
  'Baiduri & Cash',
  'BIBD Only',
  'Baiduri Bank Only',
  'Cash / Drop-off Only',
] as const;

export const BRUNEI_MEETUP_AREAS = [
  'Cube Drop-off',
  'Meetup',
  'Delivery',
] as const;



export const CLUB_LEAGUES: Record<string, string[]> = {
  'Premier League': [
    'Arsenal', 'Aston Villa', 'Bournemouth', 'Brentford', 'Brighton & Hove Albion',
    'Chelsea', 'Crystal Palace', 'Everton', 'Fulham', 'Ipswich Town', 'Liverpool',
    'Manchester City', 'Manchester United', 'Newcastle United', 'Nottingham Forest',
    'Southampton', 'Tottenham Hotspur', 'West Ham United', 'Wolverhampton Wanderers',
  ],
  'EFL Championship': ['Burnley', 'Coventry City', 'Hull City', 'Leeds United'],
  'La Liga': [
    'Athletic Bilbao', 'Atlético Madrid', 'Barcelona', 'Real Betis',
    'Real Madrid', 'Real Sociedad', 'Villarreal',
  ],
  'Serie A': [
    'AC Milan', 'Atalanta B.C.', 'Bologna FC', 'Fiorentina', 'Inter Milan',
    'Juventus', 'Lazio', 'Napoli', 'Roma',
  ],
  'Bundesliga': [
    'Bayer Leverkusen', 'Bayern Munich', 'Borussia Dortmund', 'Eintracht Frankfurt',
    'RB Leipzig', 'VfB Stuttgart', 'VfL Wolfsburg',
  ],
  'Ligue 1': ['AS Monaco', 'Marseille', 'Olympique Lyonnais', 'Paris Saint-Germain'],
  'Eredivisie': ['AFC Ajax', 'Feyenoord', 'PSV Eindhoven'],
  'Primeira Liga': ['Benfica', 'FC Porto', 'Sporting CP'],
  'Süper Lig': ['Fenerbahçe', 'Galatasaray'],
  'Scottish Premiership': ['Celtic FC', 'Rangers FC'],
  'Austrian Bundesliga': ['FC Salzburg'],
  'Primera División (Argentina)': ['River Plate'],
};

export const INTERNATIONAL_CONFEDS: Record<string, string[]> = {
  UEFA: [
    'Austria', 'Belgium', 'Croatia', 'Denmark', 'France', 'Germany',
    'Netherlands', 'Portugal', 'Scotland', 'Spain', 'Sweden', 'Switzerland', 'Turkey',
  ],
  CAF: [
    'Algeria', 'Cabo Verde', 'Egypt', 'Ghana', 'Ivory Coast',
    'Morocco', 'South Africa', 'Tunisia',
  ],
  CONMEBOL: ['Argentina', 'Brazil', 'Colombia', 'Ecuador', 'Paraguay'],
  CONCACAF: ['Canada', 'Curaçao', 'Haiti', 'Jamaica', 'Mexico', 'Panama', 'USA'],
  AFC: ['Japan', 'Jordan', 'Saudi Arabia', 'South Korea', 'Uzbekistan'],
};
export const INTERNATIONAL_TEAMS: Record<string, string[]> = {
  UEFA: [
    'Albania', 'Andorra', 'Armenia', 'Austria', 'Azerbaijan', 'Belarus', 'Belgium',
    'Bosnia and Herzegovina', 'Bulgaria', 'Croatia', 'Cyprus', 'Czechia', 'Denmark',
    'England', 'Estonia', 'Faroe Islands', 'Finland', 'France', 'Georgia', 'Germany',
    'Gibraltar', 'Greece', 'Hungary', 'Iceland', 'Israel', 'Italy', 'Kazakhstan',
    'Kosovo', 'Latvia', 'Liechtenstein', 'Lithuania', 'Luxembourg', 'Malta', 'Moldova',
    'Montenegro', 'Netherlands', 'North Macedonia', 'Northern Ireland', 'Norway',
    'Poland', 'Portugal', 'Republic of Ireland', 'Romania', 'Russia', 'San Marino',
    'Scotland', 'Serbia', 'Slovakia', 'Slovenia', 'Spain', 'Sweden', 'Switzerland',
    'Turkey', 'Ukraine', 'Wales'
  ],
  CONMEBOL: [
    'Argentina', 'Bolivia', 'Brazil', 'Chile', 'Colombia', 'Ecuador', 'Paraguay',
    'Peru', 'Uruguay', 'Venezuela'
  ],
  CONCACAF: [
    'Anguilla', 'Antigua and Barbuda', 'Aruba', 'Bahamas', 'Barbados', 'Belize',
    'Bermuda', 'British Virgin Islands', 'Canada', 'Cayman Islands', 'Costa Rica',
    'Cuba', 'Curacao', 'Dominica', 'Dominican Republic', 'El Salvador', 'Grenada',
    'Guatemala', 'Guyana', 'Haiti', 'Honduras', 'Jamaica', 'Mexico', 'Montserrat',
    'Nicaragua', 'Panama', 'Puerto Rico', 'Saint Kitts and Nevis', 'Saint Lucia',
    'Saint Vincent and the Grenadines', 'Suriname', 'Trinidad and Tobago',
    'Turks and Caicos Islands', 'United States', 'US Virgin Islands'
  ],
  CAF: [
    'Algeria', 'Angola', 'Benin', 'Botswana', 'Burkina Faso', 'Burundi', 'Cabo Verde',
    'Cameroon', 'Central African Republic', 'Chad', 'Comoros', 'Congo', 'DR Congo',
    'Djibouti', 'Egypt', 'Equatorial Guinea', 'Eritrea', 'Eswatini', 'Ethiopia',
    'Gabon', 'Gambia', 'Ghana', 'Guinea', 'Guinea-Bissau', 'Ivory Coast', 'Kenya',
    'Lesotho', 'Liberia', 'Libya', 'Madagascar', 'Malawi', 'Mali', 'Mauritania',
    'Mauritius', 'Morocco', 'Mozambique', 'Namibia', 'Niger', 'Nigeria', 'Rwanda',
    'Sao Tome and Principe', 'Senegal', 'Seychelles', 'Sierra Leone', 'Somalia',
    'South Africa', 'South Sudan', 'Sudan', 'Tanzania', 'Togo', 'Tunisia', 'Uganda',
    'Zambia', 'Zimbabwe'
  ],
  AFC: [
    'Afghanistan', 'Australia', 'Bahrain', 'Bangladesh', 'Bhutan', 'Brunei',
    'Cambodia', 'China PR', 'Chinese Taipei', 'Guam', 'Hong Kong', 'India',
    'Indonesia', 'Iran', 'Iraq', 'Japan', 'Jordan', 'Kuwait', 'Kyrgyzstan', 'Laos',
    'Lebanon', 'Macau', 'Malaysia', 'Maldives', 'Mongolia', 'Myanmar', 'Nepal',
    'North Korea', 'Oman', 'Pakistan', 'Palestine', 'Philippines', 'Qatar',
    'Saudi Arabia', 'Singapore', 'South Korea', 'Sri Lanka', 'Syria', 'Tajikistan',
    'Thailand', 'Timor-Leste', 'Turkmenistan', 'United Arab Emirates', 'Uzbekistan',
    'Vietnam', 'Yemen'
  ],
  OFC: [
    'American Samoa', 'Cook Islands', 'Fiji', 'New Caledonia', 'New Zealand',
    'Papua New Guinea', 'Samoa', 'Solomon Islands', 'Tahiti', 'Tonga', 'Vanuatu'
  ],
};

export const ALL_NATIONAL_TEAMS: string[] = Object.values(INTERNATIONAL_TEAMS)
  .flat()
  .sort((a, b) => a.localeCompare(b));

export function getConfederationForCountry(country: string): string {
  const q = country.trim().toLowerCase();
  for (const [confed, teams] of Object.entries(INTERNATIONAL_TEAMS)) {
    if (teams.some((t) => t.toLowerCase() === q)) return confed;
  }
  return 'International';
}
