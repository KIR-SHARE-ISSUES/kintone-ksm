"use strict";

let medicalRecord_Area;
let selectedActions = [];

kintone.events.on("app.record.create.show", function (event) {
  // 標準レイアウトを非表示
  const standardArea = document.querySelector(".box-gaia");
  if (standardArea) standardArea.hidden = true;

  //kintoneのレコード編集画面のを囲んでるフォーム全体にカスタムエリアを表示
  const saveArea = document.querySelector(
    ".gaia-argoui-app-edit-form.goog-scrollfloater"
  );
  if (!saveArea) return;
  const bodyTopArea = document.querySelector(".body-top");
  if (bodyTopArea) bodyTopArea.style.backgroundColor = "white";
  saveArea.appendChild(medicalRecord_Area);

  // 実施ボタンの選択処理
  document.querySelectorAll(".action-button").forEach((btn) => {
    btn.addEventListener("click", () => {
      const value = btn.value;
      const isSelected = selectedActions.includes(value);

      if (isSelected) {
        selectedActions = selectedActions.filter((item) => item !== value);
        btn.style.backgroundColor = "";
        return;
      }

      selectedActions.push(value);
      btn.style.backgroundColor = "#66cc99";
    });
  });

  //入力欄を取得(複数)
  const inputs = document.querySelectorAll(
    "#customTemperature, #myakuInput, #ketsuatsuHighInput, #ketsuatsuLowInput, #kokyuuInput"
  );
  //それぞれが入力されたとき半角数字に変えるようにバリデーション
  function HalfWidthChange(text) {
    return text.replace(/[０-９]/g, function (char) {
      return String.fromCharCode(char.charCodeAt(0) - 0xfee0);
    });
  }
  inputs.forEach(function (input) {
    input.addEventListener("change", function () {
      const regex = /^[0-9０-９]*$/;
      if (!regex.test(this.value)) {
        this.value = "";
        return;
      }
      const converted = HalfWidthChange(this.value);
      if (this.value !== converted) {
        this.value = converted;
        //console.log("input listener attached")
      }
    });
  });

  // 患者コード一覧を取得してドロップダウンに表示
  const dropdown = document.getElementById("patientCode");
  const body = {
    app: 9,
    query: '患者コード != ""',
    fields: ["患者コード"],
    totalCount: false,
  };

  kintone.api(
    kintone.api.url("/k/v1/records", true),
    "GET",
    body,
    function (resp) {
      dropdown.innerHTML = "<option value=''>選択してください</option>";
      const records = resp.records;
      records.forEach(function (record) {
        const option = document.createElement("option");
        option.value = record["患者コード"].value;
        option.textContent = record["患者コード"].value;
        dropdown.appendChild(option);
      });
    }
  );

  // ドロップダウン選択時に他アプリから情報取得して表示欄に反映
  dropdown.addEventListener("change", function (e) {
    const selectedCode = e.target.value;
    if (!selectedCode) return;

    const queryBody = {
      app: 9,
      query: `患者コード = "${selectedCode}"`,
    };

    kintone.api(
      kintone.api.url("/k/v1/records", true),
      "GET",
      queryBody,
      function (resp) {
        const data = resp.records[0];
        if (!data) {
          alert("該当する患者コードが見つかりません");
          return;
        }
        document.getElementById("nameInput").value = data["氏名"]?.value || "";
        document.getElementById("furiganaInput").value =
          data["ふりがな"]?.value || "";
        document.getElementById("byoumeiInput").value =
          data["病名"]?.value || "";
      }
    );
  });

  return event;
});

// 保存前：カスタム入力欄の値をフィールドに反映
kintone.events.on("app.record.create.submit", function (event) {
  const record = event.record;

  record["患者コード"].value =
    document.getElementById("patientCode")?.value || "";
  record["氏名"].value = document.getElementById("nameInput")?.value || "";
  record["ふりがな"].value =
    document.getElementById("furiganaInput")?.value || "";
  record["病名"].value = document.getElementById("byoumeiInput")?.value || "";

  record["体温"].value = Number(
    document.getElementById("customTemperature")?.value || ""
  );
  record["脈"].value = Number(
    document.getElementById("myakuInput")?.value || ""
  );
  record["収縮期血圧"].value = Number(
    document.getElementById("ketsuatsuHighInput")?.value || ""
  );
  record["拡張期血圧"].value = Number(
    document.getElementById("ketsuatsuLowInput")?.value || 0
  );
  record["呼吸数"].value = Number(
    document.getElementById("kokyuuInput")?.value || 0
  );

  record["朝内服"].value = document.getElementById("asaInput").checked
    ? ["済"]
    : [];
  record["昼内服"].value = document.getElementById("hiruInput").checked
    ? ["済"]
    : [];
  record["夜内服"].value = document.getElementById("yoruInput").checked
    ? ["済"]
    : [];

  record["実施したもの"].value = selectedActions;

  return event;
});

//HTML最後
medicalRecord_Area = document.createElement("div");
medicalRecord_Area.innerHTML = `
  <div
      style="
        display: flex;
        flex-direction: column;
        width: 1500px;
        border: 3px solid #000;
        padding: 20px;
      "
    >
      <div>患者情報👤</div>
      <div
        style="
          width: 1450px;
          height: 150px;
          border: 1px solid #000;
          padding: 10px;
          margin-bottom: 20px;
        "
      >
        <div style="display: flex; flex-direction: row">
        <div style="display: flex; flex-direction: column">
          <div style="margin: 5px">
            患者コード：
            <select id="patientCode" style="width: 300px; height: 30px;"></select>
          </div>
            <div style="margin: 5px">
              ふりがな：
              <input
                type="text"
                id="furiganaInput"
                style="
                  width: 300px;
                  height: 30px;
                  background-color: rgb(241, 241, 241);
                "
                readonly
              />
            </div>
            <div style="margin: 5px">
              氏名：
              <input
                type="text"
                id="nameInput"
                style="
                  width: 400px;
                  height: 40px;
                  font-size: 25px;
                  background-color: rgb(241, 241, 241);
                "
                readonly
              />
            </div>
          </div>

          <div style="padding: 10px; margin: 10px">
            病名<br />
            <input
              type="text"
              id="byoumeiInput"
              style="
                width: 600px;
                height: 80px;
                background-color: rgb(241, 241, 241);
              "
              readonly
            />
          </div>

          <div
            style="
              display: flex;
              flex-direction: column;
              margin: 10px;
              margin-left: 30px;
            "
          >
            <span
              >更新日時：<br />
              <input
                type="text"
                style="
                  width: 230px;
                  height: 20px;
                  padding: 10px;
                  background-color: rgb(241, 241, 241);
                "
                readonly
            /></span>
            <span
              >日付：<br />
              <input
                type="text"
                style="
                  width: 230px;
                  height: 20px;
                  padding: 10px;
                  background-color: rgb(241, 241, 241);
                "
                readonly
            /></span>
          </div>
        </div>
      </div>

      <div>処置💉</div>
      <div
        style="
          width: 1450px;
          height: 500px;
          display: flex;
          flex-direction: row;
          border: 1px solid #000;
          align-items: center;
          justify-content: center;
          margin-bottom: 20px;
        "
      >
        <br />
        <div
          style="
            width: 460px;
            height: 450px;
            display: flex;
            flex-direction: column;
            border: 1px solid #000;
            padding: 3px;
            margin: 10px;
          "
        >
          <div style="display: flex; flex-direction: row">
            <div
              style="
                width: 200px;
                height: 120px;
                padding: 5px;
                margin: 10px;
                background-color: rgb(74, 187, 231);
              "
            >
              <div style="color: whitesmoke">
                体温<br />
                <input
                  type="text"
                  id="customTemperature"
                  style="
                    width: 150px;
                    height: 70px;
                    margin: 7px;
                    text-align: center;
                    font-size: 50px;
                    background-color: hsla(197, 95%, 78%, 0.46);
                    border: 1px solid rgb(74, 187, 231);
                    color: white;

                  "
                />℃
              </div>
            </div>
            <div
              style="
                width: 200px;
                height: 120px;
                padding: 5px;
                margin: 10px;
                background-color: orange;
              "
            >
              <div style="color: whitesmoke">
                脈<br />
                <input
                  type="text"
                  id="myakuInput"
                  style="
                    width: 150px;
                    height: 70px;
                    margin: 7px;
                    text-align: center;
                    font-size: 50px;
                    background-color: hsla(36, 100%, 68%, 0.70);
                    border: 1px solid orange;
                    color: white;

                  "
                />回
              </div>
            </div>
          </div>
          <div
            style="
              width: 430px;
              height: 120px;
              padding: 5px;
              margin: 10px;
              background-color: rgba(255, 69, 69, 0.884);
            "
          >
            <span style="color: whitesmoke">
              血圧<br />
              <input
                type="text"
                id="ketsuatsuHighInput"
                style="
                  width: 160px;
                  height: 70px;
                  margin: 7px;
                  text-align: center;
                  font-size: 50px;
                  background-color:  rgba(253, 124, 124, 0.88);
                  border: 1px solid  rgba(255, 89, 89, 0.6);
                  color: white;
                "
              />/<input
                type="text"
                id="ketsuatsuLowInput"
                style="
                  width: 160px;
                  height: 70px;
                  margin: 7px;
                  text-align: center;
                  font-size: 50px;
                  background-color:  rgba(253, 124, 124, 0.88);
                  border: 1px solid  rgba(255, 89, 89, 0.6);
                  color: white;
                "
              />mmHg</span
            >
          </div>
          <div
            style="
              width: 200px;
              height: 120px;
              padding: 5px;
              margin: 10px;
              background-color: rgba(60, 175, 47, 0.952);
            "
          >
            <div style="color: whitesmoke">
              <span>呼吸</span><br />
              <input
                type="text"
                id="kokyuuInput"
                style="
                  width: 150px;
                  height: 70px;
                  margin: 7px;
                  text-align: center;
                  font-size: 50px;
                    background-color: rgba(159, 255, 148, 0.36);
                    border: 1px solid rgba(60, 175, 47, 0.952);
                  color: white;
                "
              />回
            </div>
          </div>
        </div>

        <div
          style="
            border: 1px solid #000;
            width: 460px;
            height: 450px;
            padding: 3px;
            margin: 10px;
            text-align: center;
            align-items: center;
            display: flex;
            justify-content: center;
            flex-direction: column;
            font-size: 40px;
          "
        >
          <div
            style="
              width: 470px;
              height: 450px;
              text-align: center;
              align-items: center;
              display: flex;
              justify-content: center;
              flex-direction: column;
            "
          >
            <div
              style="
                width: 300px;
                height: 80px;
                background-color: rgb(255, 91, 91);
                color: whitesmoke;
                margin: 20px;
                display: flex;
                text-align: center;
                align-items: center;
                display: flex;
                justify-content: center;
              "
            >
              朝内服：<input
                type="checkbox"
                id="asaInput"
                value="済"
                style="transform: scale(3)"
              />
            </div>
            <div
              style="
                width: 300px;
                height: 80px;
                background-color: rgb(253, 186, 62);
                color: whitesmoke;
                margin: 20px;
                display: flex;
                text-align: center;
                align-items: center;
                display: flex;
                justify-content: center;
              "
            >
              昼内服：<input
                type="checkbox"
                id="hiruInput"
                value="済"
                style="transform: scale(3)"
              />
            </div>
            <div
              style="
                width: 300px;
                height: 80px;
                background-color: rgba(104, 104, 175, 0.904);
                color: whitesmoke;
                margin: 20px;
                display: flex;
                text-align: center;
                align-items: center;
                display: flex;
                justify-content: center;
              "
            >
              夕内服：<input
                type="checkbox"
                id="yoruInput"
                value="済"
                style="transform: scale(3)"
              />
            </div>
          </div>
        </div>

        <div
          style="
            border: 1px solid #000;
            width: 460px;
            height: 450px;
            padding: 3px;
            margin: 10px;
            display: flex;
            text-align: center;
            align-items: center;
            display: flex;
            justify-content: center;
            flex-direction: column;
          "
        >
          実施したもの<br />
          <div
            style="
              width: 300px;
              height: 350px;
              background-color: rgb(234, 250, 244);
              padding: 10px;
              margin: 10px;
              display: flex;
              text-align: center;
              align-items: center;
              justify-content: center;
              flex-direction: column;
            "
          >
            <input
              type="button"
              value="検温"
              class="action-button"
              style="
                font-size: 20px;
                width: 200px;
                height: 50px;
                padding: 10px;
                margin: 10px;
              "
            />
            <input
              type="button"
              value="点滴"
              class="action-button"
              style="
                font-size: 20px;
                width: 200px;
                height: 50px;
                padding: 10px;
                margin: 10px;
              "
            />
            <input
              type="button"
              value="入浴"
              class="action-button"
              style="
                font-size: 20px;
                width: 200px;
                height: 50px;
                padding: 10px;
                margin: 10px;
              "
            />
            <input
              type="button"
              value="環境整備"
              class="action-button"
              style="
                font-size: 20px;
                width: 200px;
                height: 50px;
                padding: 10px;
                margin: 10px;
              "
            />
          </div>
        </div>
      </div>
    </div>
`;

/*
body-top body全体(ビミョーに灰色をけす)980幅
contents-actionmenu-gaia contents-actionmenu-edit-gaia gaia-argoui-app-theme-blue 新規入力欄保存エリア(この下につくる)
container-gaia no-navimenu-gaia no-actionmenu-gaia gaia-argoui-app-theme-blue 入力フィールド(全部)
box-gaia 入力フィールド消すほう
button-simple-cybozu input-lookup-gaia ボタンルックアップ取得部分

ルックアップで患者コードから取得できたはいいものの、保存時にルックアップ部分が空欄になってしまう状態に
ルックアップでバリューが入っても、再度の保存がkintone側が強くてできない。ルックアップを外して対応した。
*/
