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
  "Premier League": ["Arsenal", "Aston Villa", "Bournemouth", "Brentford", "Brighton & Hove Albion", "Burnley", "Chelsea", "Crystal Palace", "Everton", "Fulham", "Leeds United", "Liverpool", "Manchester City", "Manchester United", "Newcastle United", "Nottingham Forest", "Sunderland", "Tottenham Hotspur", "West Ham United", "Wolverhampton Wanderers"],
  "La Liga": ["Alaves", "Athletic Bilbao", "Atletico Madrid", "Barcelona", "Celta Vigo", "Elche", "Espanyol", "Getafe", "Girona", "Las Palmas", "Leganes", "Mallorca", "Osasuna", "Rayo Vallecano", "Real Betis", "Real Madrid", "Real Oviedo", "Real Sociedad", "Sevilla", "Valencia", "Valladolid", "Villarreal"],
  "Serie A": ["AC Milan", "Atalanta", "Bologna", "Cagliari", "Como", "Cremonese", "Empoli", "Fiorentina", "Genoa", "Hellas Verona", "Inter Milan", "Juventus", "Lazio", "Lecce", "Monza", "Napoli", "Parma", "Pisa", "Roma", "Sassuolo", "Torino", "Udinese"],
  "Bundesliga": ["Augsburg", "Bayer Leverkusen", "Bayern Munich", "Bochum", "Borussia Dortmund", "Borussia Monchengladbach", "Eintracht Frankfurt", "FC Koln", "Freiburg", "Hamburger SV", "Heidenheim", "Hoffenheim", "Mainz 05", "RB Leipzig", "St. Pauli", "Stuttgart", "Union Berlin", "Werder Bremen", "Wolfsburg"],
  "Ligue 1": ["Angers", "Auxerre", "Brest", "Le Havre", "Lens", "Lille", "Lorient", "Lyon", "Marseille", "Metz", "Monaco", "Nantes", "Nice", "Paris FC", "Paris Saint-Germain", "Rennes", "Strasbourg", "Toulouse"],
  "EFL Championship": ["Birmingham City", "Blackburn Rovers", "Bristol City", "Cardiff City", "Coventry City", "Derby County", "Hull City", "Ipswich Town", "Leicester City", "Luton Town", "Middlesbrough", "Millwall", "Norwich City", "Plymouth Argyle", "Portsmouth", "Preston North End", "Queens Park Rangers", "Sheffield United", "Sheffield Wednesday", "Southampton", "Stoke City", "Swansea City", "Watford", "West Bromwich Albion", "Wrexham"],
  "Eredivisie": ["AFC Ajax", "AZ Alkmaar", "FC Groningen", "FC Twente", "FC Utrecht", "Feyenoord", "Go Ahead Eagles", "Heerenveen", "NEC Nijmegen", "PSV Eindhoven", "Sparta Rotterdam", "Willem II"],
  "Primeira Liga": ["Benfica", "Boavista", "Braga", "Estoril", "Famalicao", "FC Porto", "Gil Vicente", "Moreirense", "Rio Ave", "Santa Clara", "Sporting CP", "Vitoria Guimaraes"],
  "Scottish Premiership": ["Aberdeen", "Celtic FC", "Dundee", "Dundee United", "Hearts", "Hibernian", "Kilmarnock", "Motherwell", "Rangers FC", "Ross County", "St. Johnstone", "St. Mirren"],
  "Saudi Pro League": ["Al-Ahli", "Al-Ettifaq", "Al-Hilal", "Al-Ittihad", "Al-Nassr", "Al-Qadsiah", "Al-Shabab", "Al-Taawoun"],
  "MLS": ["Atlanta United", "Austin FC", "Charlotte FC", "Chicago Fire", "FC Cincinnati", "Columbus Crew", "DC United", "FC Dallas", "Houston Dynamo", "Inter Miami CF", "LA Galaxy", "LAFC", "Minnesota United", "New England Revolution", "New York City FC", "New York Red Bulls", "Orlando City", "Philadelphia Union", "Portland Timbers", "Real Salt Lake", "San Diego FC", "Seattle Sounders", "Sporting Kansas City", "St. Louis City SC", "Toronto FC", "Vancouver Whitecaps"],
  "J1 League": ["Cerezo Osaka", "FC Tokyo", "Gamba Osaka", "Kashima Antlers", "Kashiwa Reysol", "Kawasaki Frontale", "Machida Zelvia", "Nagoya Grampus", "Sanfrecce Hiroshima", "Urawa Red Diamonds", "Vissel Kobe", "Yokohama F. Marinos"],
  "Brunei Super League": ["Brunei DPMM FC", "Indera SC", "Kasuka FC", "KB FC", "Kota Ranger FC", "MS ABDB", "MS PPDB", "Panchor Murai FC", "Rimba Star FC", "Wijaya FC"],
  "Other / Lower Division": []
};
export const ALL_CLUB_TEAMS: string[] = Array.from(new Set(Object.values(CLUB_LEAGUES).flat())).sort((a, b) => a.localeCompare(b));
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
export const INTERNATIONAL_CONFEDS = INTERNATIONAL_TEAMS;
