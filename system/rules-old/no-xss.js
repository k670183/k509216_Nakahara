('use strict');
const { findVariable } = require('eslint-utils');
const { traverse } = require('estraverse');

const sink = {
  CallExpression: [
    '^(window\\.|globalThis\\.)?(document\\.)?location\\.assign$',
    '^(window\\.|globalThis\\.)?(document\\.)?location\\.replace$',
    '^(window\\.|globalThis\\.)?document\\.write$',
    '^(window\\.|globalThis\\.)?document\\.writeln$',
    '^(window\\.|globalThis\\.)?eval$',
    '^(window\\.|globalThis\\.)?setTimeout$',
    '^(window\\.|globalThis\\.)?.+\\.open$', //XMLHttpRequestObject
    '^(window\\.|globalThis\\.)?open$',
    '^(window\\.|globalThis\\.)?fetch$',
    '^(window\\.|globalThis\\.)?.+\\.createContextualFragment$',
    '^(window\\.|globalThis\\.)?.+\\.addEventListener$',
    '^(window\\.|globalThis\\.)?.+\\.setAttribute$',
    '^(window\\.|globalThis\\.)?.+\\.setAttributeNS$',
  ],
  AssignmentExpression: [
    'innerHTML',
    'action',
    'location',
    'src',
    'href',
    'data',
    'formAction',
    'value',
  ],
  NewExpression: ['Function'],

  findCallExpression: (node) => {
    const names = [];
    let currentNode = node.callee;

    while (currentNode.type === 'MemberExpression') {
      names.unshift(currentNode.property.name || currentNode.property.value);
      currentNode = currentNode.object;
    }
    names.unshift(currentNode.name || currentNode.value);
    return sink.CallExpression.some((v) => new RegExp(v).test(names.join('.')));
  },

  findNewExpression: (node) => {
    if (sink.NewExpression.some((v) => v === node.callee.name)) {
      return true;
    }
    return false;
  },
  findAssignmentExpression: (node) => {
    if (sink.AssignmentExpression.some((v) => v === node.left.property.name)) {
      return true;
    }
    return false;
  },
};

const source = {
  Variables: [
    'location',
    'document',
    'window',
    'localStorage',
    'sessionStorage',
  ],
  location: [
    '^(window\\.|globalThis\\.)?(document\\.)?location(\\.hash|\\.search|\\.href|\\.host|\\.hostname|\\.port|\\.pathname|\\.protocol|\\.origin)?',
  ],
  document: [
    '^(window\\.|globalThis\\.)?document\\.(documentURI|baseURI|URL|URLUnencoded|cookie|referrer)',
  ],
  window: ['^(window\\.|globalThis\\.)name'],
  localStorage: ['^(window\\.|globalThis\\.)?localStorage\\.(getItem|.+)'],
  sessionStorage: ['^(window\\.|globalThis\\.)?sessionStorage\\.(getItem|.+)'],
  Event: ['message'],

  find: (scope, Variable, targetNode = Variable, report) => {
    if (++stackCount > 1000) {
      console.error('call stack size exceeded');
      return;
    }

    //findVariableに非対応のパターン(FunctionDeclaration)
    if (targetNode.type === 'FunctionDeclaration') {
      let programNode = targetNode;
      while (programNode.parent) {
        programNode = programNode.parent;
      }

      //関数名が一致するCallExpressionを探す
      let referenceNodes = [];
      traverse(programNode, {
        enter: (node) => {
          if (
            node.type === 'CallExpression' &&
            node.callee?.name === targetNode.id.name
          ) {
            referenceNodes.push(node);
          }
        },
      });

      return source.match(scope, Variable, referenceNodes, false, report);
    }

    let referenceNodes = findVariable(scope, targetNode)?.references;
    if (!referenceNodes) return;

    //初期のみプロパティチェック
    if (Variable === targetNode) {
      referenceNodes = referenceNodes.filter((referenceNode) => {
        const names = [];
        let currentNode = referenceNode.identifier.parent;
        while (currentNode.parent.type == 'MemberExpression') {
          currentNode = currentNode.parent;
        }
        while (currentNode.type === 'MemberExpression') {
          names.unshift(
            currentNode.property.name || currentNode.property.value
          );
          currentNode = currentNode.object;
        }
        names.unshift(currentNode.name || currentNode.value);
        return source[Variable].some((v) =>
          new RegExp(v).test(names.join('.'))
        );
      });
    } else {
      //2回目以降、targetNode自体も含まれてるため弾く
      referenceNodes = referenceNodes.filter(
        (v) => v.identifier !== targetNode
      );
    }
    return source.match(scope, Variable, referenceNodes, true, report);
  },

  match: (scope, Variable, referenceNodes, isRef = true, report) => {
    for (let referenceNode of referenceNodes) {
      let parentNode = isRef ? referenceNode.identifier.parent : referenceNode;
      //プロパティと四則演算を抜けるまで親
      while (
        ['MemberExpression', 'BinaryExpression'].some(
          (v) => v === parentNode.type
        )
      ) {
        parentNode = parentNode.parent;
      }

      //location.hash.substr()用
      if (parentNode.callee?.property?.name === 'substr') {
        parentNode = parentNode.parent;
      }

      // if (stackCount > 1) console.log(parentNode.type);
      switch (parentNode.type) {
        //関数実行
        case 'CallExpression': {
          while (parentNode.type === 'CallExpression') {
            if (sink.findCallExpression(parentNode)) {
              report({ node: parentNode, message: 'XSSable' });
              break;
            }
            parentNode = parentNode.parent;
          }
          if (parentNode.type !== 'CallExpression') {
            source.match(scope, Variable, [parentNode], false, report);
          }
          break;
        }

        //変数宣言
        case 'VariableDeclarator': {
          source.find(scope, Variable, parentNode.id, report);
          break;
        }

        //代入
        case 'AssignmentExpression': {
          if (sink.findAssignmentExpression(parentNode)) {
            report({ node: parentNode, message: 'XSSable' });
            break;
          }
          source.find(scope, Variable, parentNode.left, report);
          break;
        }

        //return 文
        case 'ReturnStatement': {
          //FunctionDeclaration,ArrowFunctionExpression,FunctionExpressionがでるまで親
          parentNode = parentNode.parent;
          while (
            ['BlockStatement', 'ForStatement', 'IfStatement'].some(
              (v) => v === parentNode.type
            )
          ) {
            parentNode = parentNode.parent;
            if (
              [
                'FunctionDeclaration',
                'ArrowFunctionExpression',
                'FunctionExpression',
              ].some((v) => v === parentNode.type)
            )
              break;
          }

          //findVariableできないやつ
          if (parentNode.type === 'FunctionDeclaration') {
            return source.find(scope, Variable, parentNode, report);
          } else {
            //できるやつ
            return source.find(scope, Variable, parentNode.parent.id, report);
          }

          break;
        }

        //new演算子
        case 'NewExpression': {
          if (sink.findNewExpression(parentNode)) {
            report({ node: parentNode, message: 'XSSable' });
            break;
          }
          source.match(scope, Variable, [parentNode.parent], false, report);
          break;
        }

        //式文
        case 'ExpressionStatement': {
          break;
        }
        //例外
        default: {
          // console.error(`${parentNode.type} is not supported`);
        }
      }
    }
  },
};
source.document.push(...source.location);
source.window.push(
  ...source.document,
  ...source.localStorage,
  ...source.sessionStorage
);

let stackCount = 0;
module.exports = (context) => {
  for (let variable of source.Variables) {
    source.find(context.getScope(), variable, variable, context.report);
    stackCount = 0;
  }

  return {
    CallExpression: (node) => {
      //Event Listner
      if (
        node.callee?.property?.name === 'addEventListener' &&
        source.Event.some((v) => v === node.arguments[0].value)
      ) {
        //EventListner第2引数(コールバック関数)の本体をさがす
        for (let defNode of findVariable(
          context.getScope(),
          node.arguments[1].name
        ).defs) {
          //その関数の第1引数が使われているNodeをsource.matchにわたす
          traverse(defNode.node.init.body, {
            enter: (node2) => {
              if (
                node2.type === 'Identifier' &&
                node2.name === defNode.node.init.params[0].name
              ) {
                source.match(
                  context.getScope(defNode),
                  '',
                  [node2.parent],
                  false,
                  context.report
                );
                stackCount = 0;
              }
            },
          });
        }
      }
    },
  };
};

module.exports.schema = [];
