export const COLORS = {
  primary: {
    DEFAULT: '#197CCD',
    50: '#E6F2FF',
    100: '#CCE5FF',
    500: '#197CCD',
    600: '#1567A8',
    700: '#115283',
  },
  secondary: {
    DEFAULT: '#FFA800',
    50: '#FFF7E6',
    100: '#FFEFCC',
    500: '#FFA800',
    600: '#E69500',
    700: '#CC8400',
  }
};

export const TONE_OPTIONS = [
  { 
    name: 'Professional', 
    value: 29, 
    color: 'bg-gray-600',
    description: 'Clean, business-oriented style' 
  },
  { 
    name: 'Futuristic', 
    value: 23, 
    color: 'bg-green-500',
    description: 'Modern, tech-inspired design' 
  },
  { 
    name: 'Fantasy', 
    value: 4, 
    color: 'bg-purple-500',
    description: 'Magical, imaginative visuals' 
  },
  { 
    name: 'Harmony', 
    value: 90, 
    color: 'bg-teal-400',
    description: 'Balanced, peaceful aesthetics' 
  }
];

export const PRESET_DIMENSIONS = {
  INSTAGRAM_POST: { width: 1080, height: 1080 },
  INSTAGRAM_STORY: { width: 1080, height: 1920 },
  INSTAGRAM_REEL: { width: 1080, height: 1920 },
  FACEBOOK_POST: { width: 1200, height: 630 },
  TWITTER_POST: { width: 1200, height: 675 },
};

export const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB
export const ACCEPTED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp'];