import { findRefs } from 'lib/findRefs';
import { getDef } from 'utils/findVariable';
import {
  getParentFunction,
  getParentFunctionIdentifier,
} from 'utils/getParent';
import { addLog, getPrevLog } from 'utils/logger';
import { reportSinkSource } from 'utils/reportSinkSource';
import { getDefParam } from './getDefParam';
import { isSanitizeFunction } from './isSanitizeFunction';
import { isXss } from './isXss';
import type { Rule, Scope, SourceCode } from 'eslint';
import type { Identifier, MemberExpression, Node } from 'estree';
import type { Log } from 'utils/logger';

export const checkSink = ({
  parentNode,
  report,
  globalScope,
  stackArr,
  stackRefs,
  parentLog,
  sourceCode,
}: {
  parentNode: Node;
  report: (descriptor: Rule.ReportDescriptor) => void;
  globalScope: Scope.Scope;
  stackArr: Node[];
  stackRefs: (Identifier | MemberExpression)[];
  parentLog: Log;
  sourceCode: SourceCode;
}): void => {
  // eslint-disable-next-line no-param-reassign
  parentLog = addLog({
    parentLog,
    log: {
      status: 'checkSink',
      child: [],
    },
    node: parentNode,
    sourceCode,
  });

  stackArr.push(parentNode);
  console.debug('-> [checkSink]', parentNode.type, parentNode.loc?.start);
  console.debug(
    'stackArr',
    stackArr.map((v) => [v.type, v.loc?.start])
  );

  switch (parentNode.type) {
    // 関数実行
    case 'CallExpression': {
      // Promiseのthen
      if (
        parentNode.callee.type === 'MemberExpression' &&
        parentNode.callee.property.type === 'Identifier' &&
        (parentNode.callee.property.name === 'then' ||
          parentNode.callee.property.name === 'catch' ||
          parentNode.callee.property.name === 'finally') &&
        (parentNode.arguments[0].type === 'ArrowFunctionExpression' ||
          parentNode.arguments[0].type === 'FunctionExpression')
      ) {
        // thenコールバックの第1引数をfindRefsへ
        findRefs({
          node: parentNode.arguments[0].params[0] as Identifier,
          globalScope,
          report,
          parentLog,
          stackArr,
          stackRefs,
          sourceCode,
        });

        break;
      }

      // Source由来の場合は弾く
      if (parentNode.callee !== getPrevLog()?.parent?.node) {
        if (isSanitizeFunction(parentNode)) {
          addLog({ log: { status: 'findRefs', info: 'sanitized' } });

          return console.debug('[exit] SANITIZED');
        }

        if (isXss({ node: parentNode })) {
          return reportSinkSource({
            sink: parentNode,
            source: stackArr[0],
            report,
          });
        }

        // Promiseのresolve
        if (parentNode.callee.type === 'Identifier') {
          const defNode = getDef({
            identifier: parentNode.callee,
            initialScope: globalScope,
          });

          // Promiseのresolveかチェック
          if (
            defNode?.parent.type === 'NewExpression' &&
            defNode.parent.parent.type === 'VariableDeclarator' &&
            defNode.parent.callee.name === 'Promise' &&
            (defNode.params as Identifier[])
              .map((identifier) => identifier.name)
              .includes(parentNode.callee.name)
          ) {
            // Promiseが格納された変数名をfindRefsへ
            findRefs({
              node: defNode.parent.parent.id,
              globalScope,
              report,
              parentLog: addLog({
                log: { status: 'Promise', child: [] },
                node: defNode.parent.parent.id,
                sourceCode,
              }),
              stackArr,
              stackRefs,
              sourceCode,
            });

            break;
          }
        }

        // 関数定義に、Source由来のパラーメータが存在する
        const defParam = getDefParam({
          callExpression: parentNode,
          globalScope,
        });

        if (defParam) {
          findRefs({
            node: defParam,
            globalScope,
            report,
            parentLog: addLog({
              log: { status: 'getDefParam', child: [] },
              node: defParam,
              sourceCode,
            }),
            stackArr,
            stackRefs,
            sourceCode,
          });

          break;
        }
      }

      checkSink({
        // @ts-ignore
        parentNode: parentNode.parent,
        report,
        globalScope,
        stackArr,
        stackRefs,
        parentLog,
        sourceCode,
      });

      break;
    }

    // 変数宣言
    case 'VariableDeclarator': {
      findRefs({
        node: parentNode.id as Identifier,
        globalScope,
        stackArr,
        report,
        stackRefs,
        parentLog,
        sourceCode,
      });

      break;
    }

    // 代入
    case 'AssignmentExpression': {
      if (
        // 左辺がSource由来の場合は弾く
        parentNode.left !== getPrevLog()?.parent?.node &&
        isXss({ node: parentNode })
      ) {
        return reportSinkSource({
          sink: parentNode,
          source: stackArr[0],
          report,
        });
      }

      findRefs({
        node: parentNode.left as Identifier | MemberExpression,
        globalScope,
        stackArr,
        report,
        stackRefs,
        parentLog,
        sourceCode,
      });

      break;
    }

    // new演算子
    case 'NewExpression': {
      if (isXss({ node: parentNode })) {
        return reportSinkSource({
          sink: parentNode,
          source: stackArr[0],
          report,
        });
      }

      {
        checkSink({
          globalScope,
          // @ts-ignore
          parentNode: parentNode.parent,
          report,
          stackArr,
          stackRefs,
          parentLog,
          sourceCode,
        });
      }

      break;
    }

    // return文
    case 'ReturnStatement': {
      const parentFunctionIdentifier = getParentFunctionIdentifier(parentNode);

      if (parentFunctionIdentifier) {
        findRefs({
          globalScope,
          report,
          stackRefs,
          stackArr,
          node: parentFunctionIdentifier,
          parentLog,
          sourceCode,
        });
      } else {
        // 無名関数
        // then
        if (
          // @ts-ignore
          getParentFunction(parentNode).parent.callee.property.name ===
            'then' &&
          // @ts-ignore
          getParentFunction(parentNode).parent.parent.type ===
            'MemberExpression' &&
          // @ts-ignore
          getParentFunction(parentNode).parent.parent.parent.type ===
            'CallExpression'
        ) {
          const nextThenFuntion =
            // @ts-ignore
            getParentFunction(parentNode).parent.parent.parent.arguments[0];

          findRefs({
            globalScope,
            report,
            stackRefs,
            stackArr,
            node: nextThenFuntion.params[0],
            parentLog,
            sourceCode,
          });
        }
      }

      break;
    }

    // 演算子 -> 親を見る
    case 'BinaryExpression': {
      checkSink({
        // @ts-ignore
        parentNode: parentNode.parent,
        report,
        globalScope,
        stackArr,
        stackRefs,
        parentLog,
        sourceCode,
      });

      break;
    }

    // プロパティ -> 親を見る
    case 'MemberExpression': {
      checkSink({
        // @ts-ignore
        parentNode: parentNode.parent,
        report,
        globalScope,
        stackArr,
        stackRefs,
        parentLog,
        sourceCode,
      });

      break;
    }

    case 'AwaitExpression': {
      checkSink({
        // @ts-ignore
        parentNode: parentNode.parent,
        report,
        globalScope,
        stackArr,
        stackRefs,
        parentLog,
        sourceCode,
      });

      break;
    }

    //例外
    default: {
      addLog({ log: { status: 'checkSink', info: 'out of statement' } });

      return console.debug(`[exit] ${parentNode.type} is not supported`);
    }
  }
};
