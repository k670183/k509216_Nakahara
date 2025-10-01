import type { Scope } from 'eslint';
import type { Identifier } from 'estree';

export const findScope = ({
  initialScope,
  identifier,
}: {
  initialScope: Scope.Scope;
  identifier: Identifier;
}): Scope.Scope | null => {
  const location = identifier.range?.[0];
  let found = false;

  let returnScope = initialScope;

  do {
    found = false;

    for (const childScope of returnScope.childScopes) {
      const range = childScope.block.range;

      if (
        range?.length &&
        location &&
        range?.[0] <= location &&
        location < range?.[1]
      ) {
        returnScope = childScope;

        found = true;

        break;
      }
    }
  } while (found);

  return returnScope ?? null;
};
