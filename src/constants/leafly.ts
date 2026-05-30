/**
 * Leafly design palette — sampled to match the app mockup.
 * Tweak these in one place to adjust the whole app's look.
 */
export const Leafly = {
  bg: '#DBEDD0', // soft mint screen background
  card: '#FFFFFF',
  cardBorder: '#86CB8E', // green outline on home cards

  brandTeal: '#56C1BE', // "Leafly" wordmark on the welcome hero
  brandBlue: '#4FAAD6', // "Leafly" / titles on home + detail

  green: '#5BA84F', // subtitles, labels, plant names, "Edit"
  greenDark: '#4C9A43',

  button: '#73C36B', // primary green button
  buttonDisabled: '#AECFA6',
  buttonText: '#FFFFFF',

  orange: '#E8894C', // thought-bubble text + onboarding field labels

  textDark: '#3A4A3A',
  textMuted: '#7A8A77',
  placeholder: '#A9B59C',
  inputBg: '#FFFFFF',
  inputBorder: '#E6E1D5',

  drop: '#5BC8F5', // water drop blue
  dueBg: '#C3E4F7', // card background when a plant is due/overdue
  dueText: '#2E86C1',

  error: '#D9534F',
} as const;

export const Radius = {
  sm: 10,
  md: 16,
  lg: 20,
  pill: 28,
} as const;
