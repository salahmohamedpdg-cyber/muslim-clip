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
} as const;

export const Licenses = [
  {
    id: 'view_only',
    label: 'Regarder uniquement',
    description: 'Lecture seule, pas de téléchargement ni modification.',
  },
  {
    id: 'download',
    label: 'Téléchargement autorisé',
    description: 'La vidéo peut être téléchargée pour usage personnel.',
  },
  {
    id: 'attribution',
    label: 'Attribution obligatoire',
    description: 'Réutilisation autorisée avec crédit au créateur.',
  },
  {
    id: 'forbidden',
    label: 'Réutilisation interdite',
    description: 'Aucune réutilisation ni modification.',
  },
] as const;

export type LicenceId = (typeof Licenses)[number]['id'];
