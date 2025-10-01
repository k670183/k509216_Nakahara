phantom.injectJs('module/lookupDangerDataFlow.js');

const system = require('system');

const page = require('webpage').create();
page.settings.localToRemoteUrlAccessEnabled = true;
page.settings.webSecurityEnabled = false;
var settings = {
  headers: {
    Referer: 'http://example.com',
  },
};
const check_domxss = function (url) {
  // console.log(url);
  //address/location.hash/setTimeoutが#以下に何かないとテイント伝搬がうまくいかない
  //undefinedじゃないとaddress/location.hash/inlineeventでエラー
  page.open(url + '#undefined', settings);

  page.onLoadFinished = function () {
    page.injectJs('module/fire_event.js');

    const taintedTrace = page.evaluate(function () {
      fire_event(document.getElementsByTagName('*'));
      return document.taintedTrace;
    });
    // console.log(taintedTrace); //テイント伝搬

    //DangerDataFlowを見つける
    const danger_data_flows = lookupDangerDataFlow(taintedTrace);
    console.log(JSON.stringify(danger_data_flows));
    //リスト 4.5: コマンドの結果として CLI に表示されるテイント伝播の結果
    //console.log(outputADangerDataFlow(danger_data_flows[0]));
    // console.log(danger_data_flows.length ? 'OK' : 'NG');

    phantom.exit(0);
  };
};

check_domxss(system.args[1]);
