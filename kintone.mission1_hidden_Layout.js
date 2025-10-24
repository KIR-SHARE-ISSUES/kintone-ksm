"use strict";

const fields = [
  { fieldCode: "患者コード" },
  { fieldCode: "病名" },
  { fieldCode: "日付" },
  { fieldCode: "更新日時" },
  { fieldCode: "氏名" },
  { fieldCode: "体温" },
  { fieldCode: "脈" },
  { fieldCode: "収縮期血圧" },
  { fieldCode: "拡張期血圧" },
  { fieldCode: "呼吸数" },
  { fieldCode: "朝内服" },
  { fieldCode: "昼内服" },
  { fieldCode: "夜内服" },
  { fieldCode: "実施したもの" },
];

//詳細レコードを表示したときに発火する
kintone.events.on("app.record.index.show", function () {
  const oldLayouts = document.querySelectorAll(".my-inner");
  oldLayouts.forEach((layout) => layout.remove());

  const table = document.querySelector(
    ".contents-gaia.app-index-contents-gaia"
  );
  if (!table) return;
  table.hidden = true;

  const toolbar = document.querySelector(".gaia-argoui-app-index-toolbar");
  if (!toolbar) return;

  //ボタンを押したらレイアウト変更
  const toggleButton = document.createElement("button");
  toggleButton.textContent = "元に戻す";
  toggleButton.style = "margin: 15px; padding: 5px 16px; font-size: 14px;";
  toolbar.appendChild(toggleButton);

  toggleButton.addEventListener("click", function () {
    const table = document.querySelector(
      ".contents-gaia.app-index-contents-gaia"
    );
    const layouts = document.querySelectorAll(".my-inner");
    if (!table || layouts.length === 0) return;

    const isHidden = table.hidden;

    //レイアウト→標準の切り替え,レイアウトを隠す
    if (isHidden) {
      table.hidden = false;
      layouts.forEach((layout) => {
        layout.hidden = true;
      });
      toggleButton.textContent = "レイアウトを変える";
      return;
    }

    table.hidden = true;
    layouts.forEach((layout) => {
      layout.hidden = false;
    });
    toggleButton.textContent = "元に戻す";
  });

  //レコード取得
  kintone.api(
    kintone.api.url("/k/v1/records.json", true),
    "GET",
    { app: 8 },
    function (resp) {
      const records = resp.records;
      if (!records || records.length === 0) {
        return;
      }
      records.forEach((record) => {
        const isAllEmpty = fields.every((field) => {
          const value = record[field.fieldCode]?.value;
          return value === "" || value === null || value === undefined;
        });
        if (isAllEmpty) {
          return;
        }

        const pager = document.querySelector(".gaia-argoui-app-index-pager");
        if (!pager) return;

        const 患者コード = record["患者コード"].value;
        const 病名 = record["病名"]?.value || "";
        const 日付 = record["日付"]?.value || "";
        const 更新日時 = record["更新日時"]?.value || "";
        const 氏名 = record["氏名"]?.value || "";
        const 体温 = record["体温"]?.value || "";
        const 脈 = record["脈"]?.value || "";
        const 収縮期血圧 = record["収縮期血圧"]?.value || "";
        const 拡張期血圧 = record["拡張期血圧"]?.value || "";
        const 呼吸数 = record["呼吸数"]?.value || "";
        const 実施したもの = record["実施したもの"]?.value || "";
        const 朝内服 = record["朝内服"]?.value || "";
        const 昼内服 = record["昼内服"]?.value || "";
        const 夜内服 = record["夜内服"]?.value || "";

        const customArea = document.createElement("div");
        customArea.innerHTML = `
  <div class="my-inner" style="width: 100%; padding: 20px; background: rgba(255, 246, 250, 1); margin-bottom: 20px;">
    <h2>患者カルテ</h2>
    <div class="largeLayout">
      <div style="display: flex; flex-direction: row; gap: 20px;">
        <div>
          <span style="padding: 5px; margin: 5px;">患者コード：</span>
          <input value="${患者コード}" type="text" style="width: 150px; padding: 5px; margin: 8px;" readonly><br>
          <span style="padding: 5px; margin: 5px;">氏名：</span>
          <input value="${氏名}" type="text" style="width: 200px; padding: 5px; margin: 8px;" readonly>
        </div>
        <div style="margin-top: 5px;">
          <div>病名：</div>
          <input value="${病名}" type="text" style="width: 400px; height: 50px; font-size: 16px !important;" readonly>
        </div>
        <div>
          <div>日付：</div>
          <input value="${日付}" type="text" readonly>
          <div>更新日時：</div>
          <input value="${更新日時}" type="text" readonly>
        </div>
      </div>
      <div style="display: flex; flex-direction:row;">
        <div style="border: 1px solid #050505ff; width: 200px; height: 220px; margin: 10px; padding: 5px;">
          <div style="padding: 5px; margin: 8px;">実施したもの：</div>
          <div style="padding: 5px; margin: 8px;">${実施したもの}</div>
        </div>
        <div style="border: 1px solid #050505ff; width: 200px; height: 220px; margin: 10px; padding: 5px;">
          <div style="padding: 5px; margin: 8px;">朝内服：${朝内服}</div>
          <div style="padding: 5px; margin: 8px;">昼内服：${昼内服}</div>
          <div style="padding: 5px; margin: 8px;">夜内服：${夜内服}</div>
        </div>
        <div style="border: 1px solid #050505ff; width: 400px; height: 220px; margin: 10px; padding: 5px;">
          <span style="display: inline-block; width: 60px; padding: 5px; margin: 8px;">体温：</span><input data-code="${患者コード}" value="${体温}" type="text" style="width: 100px;" readonly><br>
          <span style="display: inline-block; width: 60px; padding: 5px; margin: 8px;">脈：</span><input data-code="${患者コード}" value="${脈}" type="text" style="width: 100px;" readonly><br>
          <span style="display: inline-block; width: 60px; padding: 5px; margin: 8px;">血圧：</span>
          <input value="${収縮期血圧}" type="text" style="width: 100px;" readonly> /
          <input value="${拡張期血圧}" type="text" style="width: 100px;" readonly><br>
          <span style="display: inline-block; width: 60px; margin: 8px; padding: 5px;">呼吸数：</span><input data-code="${患者コード}" value="${呼吸数}" type="text" style="width: 100px;" readonly><br>
        </div>
      </div>
    </div>
  </div>
`;
        pager.insertAdjacentElement("afterend", customArea);
      });
    }
  );

  return;
});

/*
gaia-argoui-app-index-toolbar 標準レイアウトの横(設計とか集計ボタンがあるエリア)
gaia-argoui-app-index-pager コンテンツ数表示エリア上
contents-bottommenu-gaia コンテンツ数表示エリア下
*/
