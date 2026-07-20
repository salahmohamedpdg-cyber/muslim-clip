import { Brand } from '@/constants/theme';

const tint = Brand.green;

export default {
  light: {
    text: Brand.ink,
    background: Brand.cream,
    tint,
    tabIconDefault: '#9AB5A5',
    tabIconSelected: tint,
  },
  dark: {
    text: Brand.white,
    background: Brand.ink,
    tint: Brand.greenMuted,
    tabIconDefault: '#666',
    tabIconSelected: Brand.greenMuted,
  },
};
