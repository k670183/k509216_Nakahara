import { getDef, getRefs } from 'utils/findVariable';
import type { Scope } from 'eslint';
import type { CallExpression, Identifier } from 'estree';

//[] #46 getDefParamにおきかえられる?
export const getEventParamRefs = ({
  callExpression,
  globalScope,
}: {
  callExpression: CallExpression;
  globalScope: Scope.Scope;
}): Identifier[] => {
  if (
    // find addEventListener
    callExpression.callee.type === 'MemberExpression' &&
    callExpression.callee.property.type === 'Identifier' &&
    callExpression.callee.property.name === 'addEventListener' &&
    // [] #28 MemberExpressionのときの対応
    // [] #29 直書き関数のときの対応
    // listener is variable
    callExpression.arguments[1].type === 'Identifier'
  ) {
    //[] #64 イベント名のチェック

    // Listener Function definition Node
    const def = getDef({
      initialScope: globalScope,
      identifier: callExpression.arguments[1],
    });

    if (def) {
      // 第1引数Nodeの取り出し
      // FunctionDeclaration用とVariableDeclarator用の書き方
      const eventParam = def.params?.[0] ?? def.init?.params?.[0];

      // eventParamの参照を検索
      const eventParamRefs = getRefs({
        initialScope: globalScope,
        node: eventParam,
      });

      if (eventParamRefs && eventParamRefs.length > 0) {
        return eventParamRefs;
      }
    }
  }

  return [];
};
