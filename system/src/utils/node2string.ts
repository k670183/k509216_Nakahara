import { CallExpression, Identifier, MemberExpression } from 'estree';

export const callExpression2string = (
  callExpression: CallExpression
): string => {
  if (
    callExpression.callee.type === 'MemberExpression' ||
    callExpression.callee.type === 'Identifier'
  ) {
    return identifierOrMemberExpression2string(callExpression.callee);
  }

  throw new Error(
    `callExpression.callee.type ${callExpression.callee.type} is not supported`
  );
};

export const identifierOrMemberExpression2string = (
  node: Identifier | MemberExpression
): string => {
  if (node.type === 'Identifier') {
    return node.name;
  }

  let child: Identifier | MemberExpression = node;
  const arr: string[] = [];

  while (child.type === 'MemberExpression') {
    arr.push((child.property as Identifier).name);
    child = child.object as Identifier | MemberExpression;
  }

  arr.push(child.name);

  return arr.reverse().join('.');
};
