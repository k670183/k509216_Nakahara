import { SANITZE } from 'def/SANITIZE';
import { callExpression2string } from 'utils/node2string';
import type { CallExpression } from 'estree';

export const isSanitizeFunction = (callExpression: CallExpression): boolean => {
  return SANITZE.funcNames.includes(callExpression2string(callExpression));
};
