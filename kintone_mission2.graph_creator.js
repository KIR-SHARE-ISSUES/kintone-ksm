console.log("００");

(function () {
  "use strict";

  const EVENTS = [
    "app.record.detail.show",
    "app.record.create.show",
    "app.record.edit.show",
    "app.record.create.change.フォルダ番号",
    "app.record.edit.change.フォルダ番号",
  ];

  kintone.events.on(EVENTS, function (event) {
    fetchAndDrawGraph(event);
    return event;
  });

  function fetchAndDrawGraph(event) {
    const record = event.record;
    const folderFieldCode = Object.keys(record).find((key) =>
      key.startsWith("フォルダ番号_")
    );
    const folderNumber = folderFieldCode ? record[folderFieldCode].value : null;

    const TITLE_FIELD_CODE = "グラフタイトル";
    const graphSpaceContainer =
      kintone.app.record.getSpaceElement("graph_space");
    const SPACE_ELEMENT_ID = "graph_space";
    const graphTitle = record[TITLE_FIELD_CODE]?.value || "データグラフ";

    if (!graphSpaceContainer) {
      console.warn("グラフ描画用のスペースフィールドが見つかりません。");
      return;
    }

    if (!folderNumber) {
      graphSpaceContainer.innerHTML =
        '<p class="text-center text-gray-500">フォルダ番号が未指定です。</p>';
      return;
    }

    const folderAppId = 23;
    const query = `フォルダ番号 = "${folderNumber}"`;

    kintone.api(
      kintone.api.url("/k/v1/records", true),
      "GET",
      {
        app: folderAppId,
        query: query,
        fields: ["添付ファイル"],
      },
      function (resp) {
        const record = resp.records?.[0];
        if (!record) {
          graphSpaceContainer.innerHTML =
            '<p class="text-center text-gray-500">該当フォルダが見つかりません。</p>';
          return;
        }

        const files = record["添付ファイル"]?.value;
        if (!files || files.length === 0) {
          graphSpaceContainer.innerHTML =
            '<p class="text-center text-gray-500">該当フォルダにファイルがありません。</p>';
          return;
        }

        const fileKey = files[0]?.fileKey;
        if (!fileKey) {
          graphSpaceContainer.innerHTML =
            '<p class="text-center text-red-500">ファイルキーが取得できませんでした。</p>';
          return;
        }

        downloadFile(fileKey, graphSpaceContainer, graphTitle);
      },
      function (error) {
        console.error("フォルダ保管アプリからの取得に失敗:", error);
        graphSpaceContainer.innerHTML =
          '<p class="text-center text-red-500">エラー: フォルダ情報の取得に失敗しました。</p>';
      }
    );
  }

  function downloadFile(fileKey, graphContainer, title) {
    graphContainer.innerHTML =
      '<p class="text-center text-blue-500">ファイルをダウンロード中...</p>';

    kintone.api(
      kintone.api.url("/k/v1/file", true),
      "GET",
      { fileKey: fileKey },
      function (resp) {
        if (!(resp instanceof Blob)) {
          graphContainer.innerHTML =
            '<p class="text-center text-red-500">エラー: ファイル形式が不正です。</p>';
          return;
        }

        const reader = new FileReader();

        reader.onload = function () {
          const csvText = reader.result;
          try {
            const chartData = parseCSVData(csvText, title);
            drawChart(graphContainer, chartData);
          } catch (e) {
            console.error("データ解析またはグラフ描画中にエラー:", e);
            graphContainer.innerHTML =
              '<p class="text-center text-red-500">エラー: データの解析に失敗しました。ファイル形式が不正です。</p>';
          }
        };

        reader.onerror = function (e) {
          console.error("ファイルの読み込み中にエラー:", e);
          graphContainer.innerHTML =
            '<p class="text-center text-red-500">エラー: ファイル内容の読み込みに失敗しました。</p>';
        };

        reader.readAsText(resp);
      },
      function (error) {
        console.error("File Download Failed:", error);
        graphContainer.innerHTML =
          '<p class="text-center text-red-500">エラー: ファイルダウンロードに失敗しました。権限を確認してください。</p>';
      }
    );
  }

  function parseCSVData(csvText, title) {
    const lines = csvText.trim().split("\n");
    const labels = [];
    const data = [];

    for (let i = 1; i < lines.length; i++) {
      const line = lines[i].trim();
      if (!line) continue;

      const parts = line.split(",");
      if (parts.length >= 2) {
        labels.push(parts[0].trim());
        data.push(parseFloat(parts[1].trim()));
      }
    }

    return {
      labels: labels,
      datasets: [
        {
          label: title,
          data: data,
          backgroundColor: "rgba(75, 192, 192, 0.5)",
          borderColor: "rgba(75, 192, 192, 1)",
          borderWidth: 1,
        },
      ],
    };
  }

  function drawChart(container, chartData) {
    container.innerHTML =
      '<canvas id="kintoneGraphCanvas" style="max-width: 100%; height: 400px;"></canvas>';

    const ctx = document.getElementById("kintoneGraphCanvas").getContext("2d");

    new Chart(ctx, {
      type: "bar",
      data: chartData,
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            display: false,
          },
          title: {
            display: true,
            text: chartData.datasets[0].label,
            font: { size: 16 },
          },
        },
        scales: {
          y: {
            beginAtZero: true,
          },
        },
      },
    });
  }
})();
