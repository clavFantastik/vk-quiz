export const AVATAR_COLORS = [
  'from-purple-500 to-pink-500',
  'from-blue-500 to-cyan-500',
  'from-green-500 to-teal-500',
  'from-orange-500 to-red-500',
  'from-indigo-500 to-purple-500',
  'from-yellow-400 to-orange-500',
] as const;

export const ANSWER_COLORS = [
  { bg: 'bg-red-500 hover:bg-red-600', ring: 'ring-red-300', plain: 'bg-red-500' },
  { bg: 'bg-blue-500 hover:bg-blue-600', ring: 'ring-blue-300', plain: 'bg-blue-500' },
  { bg: 'bg-yellow-500 hover:bg-yellow-600', ring: 'ring-yellow-300', plain: 'bg-yellow-500' },
  { bg: 'bg-green-500 hover:bg-green-600', ring: 'ring-green-300', plain: 'bg-green-500' },
] as const;
