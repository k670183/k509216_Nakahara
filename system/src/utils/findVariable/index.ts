import {
  getParentMemberExpression,
  getTopIdentifierFromMemberExpression,
} from 'utils/getParent';
import { identifierOrMemberExpression2string } from 'utils/node2string';
import { findScope } from './findScope';
import type { Scope } from 'eslint';
import type { Identifier, MemberExpression } from 'estree';

const findVariable = ({
  name,
  identifier,
  initialScope,
}: {
  name?: string;
  identifier?: Identifier;
  initialScope: Scope.Scope;
}): Scope.Variable | null => {
  if (identifier === undefined && name === undefined) {
    throw new Error('need identifier or name');
  }

  let scope: Scope.Scope | null = initialScope;
  let varName = '';

  // identifierがある場合は、スコープ探索
  if (identifier) {
    varName = identifier.name;
    scope = findScope({
      initialScope,
      identifier,
    });
  } else if (name) {
    // INFO: nameの場合は与えられたスコープ(globalScope)で検索
    varName = name;
  }

  while (scope) {
    const variable = scope.set.get(varName);

    if (variable) {
      return variable;
    }

    scope = scope.upper;
  }

  return null;
};

// original implementation
// https://github.com/mysticatea/eslint-utils/blob/c3b1d38328dc3a5278b208a58186a0735315f58f/src/find-variable.js

export const getDef = ({
  name,
  identifier,
  initialScope,
}: {
  name?: string;
  identifier?: Identifier;
  initialScope: Scope.Scope;
}) => {
  const variable = findVariable({ name, identifier, initialScope });

  return variable?.defs?.[0]?.node ?? null;
};

export const getRefs = ({
  name,
  node,
  initialScope,
}: {
  name?: string;
  node?: Identifier | MemberExpression;
  initialScope: Scope.Scope;
}): Identifier[] | null => {
  switch (node?.type) {
    case 'Identifier': {
      const references = findVariable({
        identifier: node,
        initialScope,
      })?.references.map((ref) => ref.identifier);

      if (references) {
        // referencesにnode自身も含まれるため弾く
        return references.filter((ref) => ref !== node);
      }

      break;
    }

    case 'MemberExpression': {
      const identifier = getTopIdentifierFromMemberExpression(node);
      const references = findVariable({
        identifier,
        initialScope,
      })?.references.map((ref) => ref.identifier);

      if (references) {
        return (
          references
            // referencesにnode自身も含まれるため弾く
            .filter((ref) => ref !== identifier)
            // 検索対象のMemberExpressionと一致するものを取り出し
            .filter(
              (ref) =>
                identifierOrMemberExpression2string(
                  getParentMemberExpression(ref)
                ) === identifierOrMemberExpression2string(node)
            )
        );
      }

      break;
    }

    // name
    default: {
      if (name !== undefined) {
        const references = findVariable({ name, initialScope })?.references.map(
          (ref) => ref.identifier
        );

        if (references) {
          return references;
        }
      }

      break;
    }
  }

  return null;
};
