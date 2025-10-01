/* eslint-disable no-param-reassign */
import type { SourceCode } from 'eslint';
import type { Node } from 'estree';

export type Log = {
  status: string;
  info?: string;
  loc?: `${number}:${number}`;
  type?: string;
  child?: Log[];
  node?: Node;
  parent?: Log | null;
};

export let ROOTLOG: Log = {
  status: 'ROOT',
  child: [],
};

let prevLog = ROOTLOG;

export const addLog = ({
  parentLog,
  log,
  node,
  sourceCode,
}: {
  parentLog?: Log;
  log: Log;
  node?: Node;
  sourceCode?: SourceCode;
}) => {
  if (node) {
    log.info ??= sourceCode!.getText(node);
    log.loc ??= `${node.loc!.start.line}:${node.loc!.start.column}`;
    log.type ??= node.type;
  }

  if (parentLog === undefined) {
    log.parent = prevLog;
    log.node = node;
    prevLog.child!.push(log);
  } else {
    log.parent = parentLog;
    log.node = node;
    parentLog.child!.push(log);
  }

  prevLog = log;

  return log;
};

export const getPrevLog = () => prevLog;

// WARNING: overrride ROOTLOG ans reset Log
export const getLogJSON = () => {
  traverse({});
  const json = JSON.stringify(ROOTLOG);
  // vitest testConcurrent用初期化
  ROOTLOG = {
    status: 'ROOT',
    child: [],
  };

  return json;
};

/** remove some props from ROOTLOG (default) */
const traverse = ({
  Logs = ROOTLOG.child,
  callBack = (log) => {
    delete log.parent;
    delete log.node;
  },
}: {
  Logs?: Log[];
  callBack?: (log: Log) => void;
}) => {
  // 深さ優先探索
  for (const log of Logs!) {
    callBack(log);

    if (log.child) {
      traverse({ Logs: log.child });
    }
  }
};
