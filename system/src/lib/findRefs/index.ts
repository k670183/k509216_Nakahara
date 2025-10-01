import { SOURCE } from 'def/SOURCE';
import { checkSink } from 'lib/checkSink';
import { getRefs } from 'utils/findVariable';
import { getParentMemberExpression } from 'utils/getParent';
import { addLog } from 'utils/logger';
import { identifierOrMemberExpression2string } from 'utils/node2string';
import type { Rule, Scope, SourceCode } from 'eslint';
import type { Identifier, MemberExpression, Node } from 'estree';
import type { Log } from 'utils/logger';

export const findRefs = ({
  node,
  name,
  globalScope,
  stackArr,
  stackRefs,
  report,
  parentLog,
  sourceCode,
}: {
  node?: Identifier | MemberExpression;
  name?: string;
  globalScope: Scope.Scope;
  stackArr: Node[];
  stackRefs: (Identifier | MemberExpression)[];
  report: (descriptor: Rule.ReportDescriptor) => void;
  parentLog: Log;
  sourceCode: SourceCode;
}): void => {
  let refs = getRefs({ name, node, initialScope: globalScope });

  if (refs === null) {
    addLog({ log: { status: 'findRefs', info: 'no refs' } });

    return console.debug('[exit] no refs');
  }

  // 初期プロパティチェック
  if (name) {
    refs = refs.filter((ref) => {
      const string = identifierOrMemberExpression2string(
        getParentMemberExpression(ref)
      );

      // @ts-ignore
      return SOURCE[name].some((re) => new RegExp(re).test(string));
    });
  } else {
    // すでにrefしたもの弾く
    refs = refs.filter((ref) => !stackRefs.includes(ref));
  }

  if (refs.length === 0) {
    addLog({ log: { status: 'findRefs', info: 'no refs' } });

    return console.debug('[exit] no refs');
  }

  if (node) {
    stackRefs.push(node);
  }

  stackRefs.push(...refs);

  const id = Math.random().toString(16).slice(-2).toUpperCase();
  console.debug(
    `\n#${id} [findRefs]`,
    // @ts-ignore
    refs.map((identifier) => [identifier.name, identifier.loc.start])
  );

  // checkSink呼び出し
  for (let i = 0; i < refs.length; i++) {
    console.debug(`\n#${id} [ref] ${i + 1}/${refs.length}`, [
      refs[i].name,
      refs[i].loc?.start,
    ]);

    checkSink({
      globalScope,
      // @ts-ignore
      parentNode: refs[i].parent,
      report,
      // 新規Sorceごとにリセット
      stackArr: name === undefined ? stackArr : [],
      //[] 新規Sorceごとにリセットする?
      stackRefs,
      parentLog: addLog({
        parentLog,
        log: {
          status: 'findRefs',
          info: name ?? refs[i].name,
          child: [],
        },
        node: refs[i],
        sourceCode,
      }),
      sourceCode,
    });
  }
};
