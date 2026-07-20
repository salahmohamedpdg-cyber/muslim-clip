export const Brand = {
  name: 'Muslim Clip',
  green: '#1B7A4E',
  greenDark: '#0F5132',
  greenLight: '#E8F5EE',
  greenMuted: '#4C9B74',
  cream: '#F7FBF8',
  ink: '#12241A',
  muted: '#5C6B62',
  danger: '#C0392B',
  white: '#FFFFFF',
  black: '#000000',
  overlay: 'rgba(0,0,0,0.45)',
  amber: '#C47F17',
} as const;

export const Licenses = [
  {
    id: 'private',
    label: 'Usage privé uniquement',
    description: 'Réservé à un usage personnel, non partageable.',
  },
  {
    id: 'view_only',
    label: 'Regarder uniquement',
    description: 'Lecture seule, pas de téléchargement ni modification.',
  },
  {
    id: 'free',
    label: 'Utilisation gratuite',
    description: 'Réutilisation libre sans paiement.',
  },
  {
    id: 'download',
    label: 'Téléchargement autorisé',
    description: 'La ressource peut être téléchargée.',
  },
  {
    id: 'attribution',
    label: 'Attribution obligatoire',
    description: 'Réutilisation autorisée avec crédit au créateur.',
  },
  {
    id: 'paid',
    label: 'Utilisation payante',
    description: 'Licence commerciale / payante (paiement réel plus tard).',
  },
  {
    id: 'forbidden',
    label: 'Réutilisation interdite',
    description: 'Aucune réutilisation ni modification.',
  },
] as const;

export type LicenceId = (typeof Licenses)[number]['id'];

export const ResourceTypes = [
  'clip',
  'footage',
  'image',
  'png',
  'animation',
  'audio',
  'nashid',
  'sfx',
  'subtitle',
  'template',
  'font',
  'logo',
  'intro',
  'outro',
] as const;

export type ResourceType = (typeof ResourceTypes)[number];
