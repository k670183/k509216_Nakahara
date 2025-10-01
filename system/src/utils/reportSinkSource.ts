import { addLog } from './logger';
import type { Rule } from 'eslint';
import type { Node } from 'estree';

export const reportSinkSource = ({
  sink,
  source,
  report,
}: {
  sink: Node;
  source: Node;
  report: (descriptor: Rule.ReportDescriptor) => void;
}): void => {
  addLog({ log: { status: 'report' } });
  console.debug('[exit] report');
  const id = Number(
    `${sink.loc?.start.column}${sink.loc?.start.line}${source.loc?.end.column}${source.loc?.end.line}`
  ).toString(16);

  report({
    node: source,
    message: `#${id} Source`,
  });

  switch (sink.type) {
    case 'CallExpression': {
      return report({
        node: sink,
        message: `#${id} Sink`,
        suggest: [
          {
            desc: 'Insert sanitize function',
            *fix(fixer) {
              yield fixer.insertTextBefore(
                sink.arguments[0],
                'DOMPurify.sanitize('
              );
              yield fixer.insertTextAfter(sink.arguments.at(-1)!, ')');
            },
          },
        ],
      });
    }

    case 'AssignmentExpression': {
      return report({
        node: sink,
        message: `#${id} Sink`,
        suggest: [
          {
            desc: 'Insert sanitize function',
            *fix(fixer) {
              yield fixer.insertTextBefore(sink.right, 'DOMPurify.sanitize(');
              yield fixer.insertTextAfter(sink.right, ')');
            },
          },
        ],
      });
    }

    default: {
      return report({
        node: sink,
        message: `#${id} Sink`,
      });
    }
  }
};
