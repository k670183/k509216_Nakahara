import type {
  ArrowFunctionExpression,
  CallExpression,
  FunctionDeclaration,
  FunctionExpression,
  Identifier,
  MemberExpression,
  Node,
  ReturnStatement,
} from 'estree';

/** Identifierから親のMemberExpressionを返す */
export const getParentMemberExpression = (
  node: Identifier
): Identifier | MemberExpression => {
  // @ts-ignore
  let parentNode = node.parent;

  // MemberExpressionではないIdentifier単体
  if (parentNode.type !== 'MemberExpression') {
    return node;
  }

  while (parentNode.parent.type === 'MemberExpression') {
    parentNode = parentNode.parent;
  }

  return parentNode;
};

export const getParentFunction = (
  node: ReturnStatement
): ArrowFunctionExpression | FunctionDeclaration | FunctionExpression => {
  // @ts-ignore
  let parentNode = node.parent;

  while (
    ['BlockStatement', 'ForStatement', 'IfStatement'].includes(parentNode.type)
  ) {
    if (
      [
        'FunctionDeclaration',
        'ArrowFunctionExpression',
        'FunctionExpression',
      ].includes(parentNode.type)
    ) {
      break;
    }

    parentNode = parentNode.parent;
  }

  return parentNode;
};

/** returnStatementから親関数の名前ノード取り出し */
export const getParentFunctionIdentifier = (
  node: ReturnStatement
): Identifier | null => {
  const parentNode = getParentFunction(node);

  switch (parentNode.type) {
    case 'FunctionDeclaration': {
      return parentNode.id;
    }

    case 'ArrowFunctionExpression': {
      //[] variable declarationのときのみでassignment expression対応できてない?
      // @ts-ignore
      return parentNode.parent.id;
    }

    case 'FunctionExpression': {
      // @ts-ignore
      return parentNode.parent.id;
    }
  }
};

/** foo.bar.baz から foo を取り出す */
export const getTopIdentifierFromMemberExpression = (
  node: MemberExpression
): Identifier => {
  let currentNode = node.object;

  while (currentNode.type === 'MemberExpression') {
    currentNode = currentNode.object;
  }

  return currentNode as Identifier;
};

/*
f(foo.bar)のとき
getParentArg(bar) -> foo.barのノード

f(foo + 1)のとき
getParentArg(foo) -> foo + 1のノード

f(foo + 1)のとき
getParentArg(foo) -> fooのノード
*/
/** 引数に含まれるノードから、該当する引数ノードを取り出し */
export const getParentArg = ({
  callExpression,
  node,
}: {
  callExpression: CallExpression;
  node: Node;
}): Node => {
  // @ts-ignore
  let currentNode = node.parent;

  while (['MemberExpression', 'BinaryExpression'].includes(currentNode.type)) {
    if (currentNode.parent === callExpression) {
      return currentNode;
    }

    // @ts-ignore
    currentNode = currentNode.parent;
  }

  // 親を見る必要がなかった場合、callExpression(node)のパターン
  return node;
};
