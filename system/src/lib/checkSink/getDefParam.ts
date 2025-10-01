import { Scope } from 'eslint';
import { CallExpression, Identifier } from 'estree';
import { getDef } from 'utils/findVariable';
import { getParentArg } from 'utils/getParent';
import { getPrevLog } from 'utils/logger';

/** CallExpressionと引数の番目から、定義元関数の該当パラメータのノードを返す */
export const getDefParam = ({
  callExpression,
  globalScope,
  paramNum = detectParamNum(callExpression),
}: {
  callExpression: CallExpression;
  globalScope: Scope.Scope;
  paramNum?: number;
}): Identifier | null => {
  //[] #43 calleがMemberExpressionのときの対応
  if (callExpression.callee.type === 'Identifier') {
    const def = getDef({
      identifier: callExpression.callee,
      initialScope: globalScope,
    });

    if (def) {
      return def.params?.[paramNum] ?? def.init?.params?.[paramNum] ?? null;
    }
  }

  return null;
};

const detectParamNum = (callExpression: CallExpression): number => {
  // 前の前の探索ノード = callExpressionの引数に含まれるsource由来のノード
  const sourceInArg = getPrevLog().parent?.node;

  if (sourceInArg === undefined) {
    return -1;
  }

  const sourceArg = getParentArg({
    callExpression: callExpression,
    node: sourceInArg,
  });

  return callExpression.arguments.findIndex((arg) => arg === sourceArg);
};
