import { SOURCE } from 'def/SOURCE';
import { checkSink } from 'lib/checkSink';
import { getEventParamRefs } from 'lib/event/getEventParamRefs';
import { findRefs } from 'lib/findRefs';
import { ROOTLOG, addLog, getLogJSON } from 'utils/logger';
import type { Rule } from 'eslint';

if (process.env.DEBUG !== 'true') console.debug = () => {};

const rule: Rule.RuleModule = {
  meta: {
    hasSuggestions: true,
    // fixable: 'code',
  },

  create: ({ report, getScope, getSourceCode }) => {
    const globalScope = getScope();
    const sourceCode = getSourceCode();
    // const scopeManager = sourceCode.scopeManager;

    // variable
    for (const variable of SOURCE.variables) {
      const variableLog = addLog({
        parentLog: ROOTLOG,
        log: { status: variable, child: [] },
      });

      console.debug(`\n---${variable}---`);
      findRefs({
        globalScope,
        report,
        name: variable,
        stackArr: [],
        stackRefs: [],
        parentLog: variableLog,
        sourceCode,
      });
    }

    console.debug('\n---event---');
    const eventLog = addLog({
      parentLog: ROOTLOG,
      log: { status: 'event', child: [] },
    });

    return {
      CallExpression: (node) => {
        const parentLog = addLog({
          parentLog: eventLog,
          log: {
            status: 'CallExpression',
            child: [],
          },
          node,
          sourceCode,
        });
        console.debug('\n[CallExpression]', node.loc);

        const eventParamRefs = getEventParamRefs({
          callExpression: node,
          globalScope,
        });

        if (eventParamRefs.length === 0) {
          addLog({
            log: { status: 'getEventParamRefs', info: 'no eventParamRefs' },
          });

          return console.debug('[exit] no eventParamRefs');
        }

        for (const eventParamRef of eventParamRefs) {
          console.debug(
            '=>',
            'eventParamRef',
            // @ts-ignore
            sourceCode.getText(eventParamRef.parent)
          );

          checkSink({
            // @ts-ignore
            parentNode: eventParamRef.parent,
            report,
            globalScope,
            stackArr: [node],
            stackRefs: [],
            parentLog: addLog({
              parentLog,
              log: {
                status: 'eventParamRef',
                child: [],
              },
              node: eventParamRef,
              sourceCode,
            }),
            sourceCode,
          });
        }
      },

      onCodePathEnd: (_, node) => {
        if (node.type === 'Program' && process.env.DEBUG === 'true') {
          console.debug('\n' + getLogJSON());
        }
      },
    };
  },
};

module.exports = rule;
