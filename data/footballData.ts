export const CARD_BRANDS = ['Topps', 'Panini', 'Futera', 'Leaf', 'Upper Deck', 'Other'] as const;

export const CARD_RARITIES = [
  'Base',
  'Insert / Foil / Holo',
  'Numbered (/99, /50, etc.)',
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
  'Gadong / Kiulap',
  'Bandar / Berakas',
  'Sengkurong / Jerudong',
  'Tutong',
  'Kuala Belait / Seria',
  'Runner / Delivery Only',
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
