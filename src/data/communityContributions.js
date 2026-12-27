import quietMorningPalette from '../../community/palettes/quiet-morning.json';
import quietInterfaceTokens from '../../community/tokens/quiet-interface.json';
import groundedButton from '../../community/components/grounded-button.json';
import { validateContributionFiles } from './communityValidation.js';

const files = [
  { file: '../../community/palettes/quiet-morning.json', data: quietMorningPalette },
  { file: '../../community/tokens/quiet-interface.json', data: quietInterfaceTokens },
  { file: '../../community/components/grounded-button.json', data: groundedButton },
];

const validationErrors = validateContributionFiles(files);
const invalidFiles = new Set(validationErrors.map(({ file }) => file));

export const communityContributions = files
  .filter(({ file }) => !invalidFiles.has(file))
  .map(({ file, data }) => ({ ...data, file }));

export { validationErrors as communityValidationErrors };
