import { SINK } from 'def/SINK';
import {
  AssignmentExpression,
  CallExpression,
  Identifier,
  NewExpression,
} from 'estree';
import { callExpression2string } from 'utils/node2string';

export const isXss = ({
  node,
}: {
  node: AssignmentExpression | CallExpression | NewExpression;
}): boolean => {
  switch (node.type) {
    case 'CallExpression': {
      return SINK.callExpression.some((re) =>
        new RegExp(re).test(callExpression2string(node))
      );
    }

    case 'AssignmentExpression': {
      let identifier: Identifier;

      if (node.left.type === 'Identifier') {
        identifier = node.left;
      } else if (node.left.type === 'MemberExpression') {
        identifier = node.left.property as Identifier;
      }

      return SINK.assignmentExpression.some((re) =>
        new RegExp(re).test(identifier.name)
      );
    }

    case 'NewExpression': {
      return SINK.newExpression.some((re) =>
        // @ts-ignore
        new RegExp(re).test(node.callee.name)
      );
    }
  }
};
