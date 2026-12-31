const GOOGLE = {
  Inter: '400;700', Roboto: '400;700', Poppins: '400;700', Lato: '400;700', Montserrat: '400;700', 'Open Sans': '400;700', Nunito: '400;700',
  Raleway: '400;700', 'DM Sans': '400;700', 'Work Sans': '400;700', Rubik: '400;700', Manrope: '400;700', 'Space Grotesk': '400;700',
  Oswald: '400;700', Merriweather: '400;700', Lora: '400;700', 'Playfair Display': '400;700', 'Dancing Script': '400;700', Pacifico: '400',
};
const SYSTEM = ['Arial', 'Georgia', 'Verdana', 'Trebuchet MS', 'Times New Roman', 'Courier New', 'monospace'];
export const FONT_OPTIONS = [['inherit', 'Default'], ...[...Object.keys(GOOGLE), ...SYSTEM].map((f) => [f, f])];
export const fontImport = (f) => (GOOGLE[f] ? `@import url('https://fonts.googleapis.com/css2?family=${f.replace(/ /g, '+')}:wght@${GOOGLE[f]}&display=swap');` : '');
export const fontStack = (f) => (!f || f === 'inherit' ? 'inherit' : f === 'monospace' ? f : `'${f}', sans-serif`);
