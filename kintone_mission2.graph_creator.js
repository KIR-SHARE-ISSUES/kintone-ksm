console.log("ttt");
(function () {
  "use strict";
  kintone.events.on("app.record.detail.show", function (event) {
    fetchAndDrawGraph();
    return event;
  });
})();

