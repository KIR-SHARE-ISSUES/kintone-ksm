console.log("oo");

kintone.events.on("app.record.detail.show", async (event) => {
  console.log("グラフ表示処理開始");

  const record = event.record;
  const folderId = record.グラフ番号.value;
  const space = kintone.app.record.getSpaceElement("graph_space");

  const client = new KintoneRestAPIClient();
  const folderAppId = 23;

  try {
    const query = `フォルダ番号 = "${folderId}"`;
    const result = await client.record.getRecords({ app: folderAppId, query });

    if (result.records.length === 0) {
      space.innerText = "該当するフォルダが見つかりません";
      return event;
    }

    const folderRecord = result.records[0];
    const fileKey = folderRecord.添付ファイル.value[0]?.fileKey;

    if (!fileKey) {
      space.innerText = "添付ファイルが見つかりません";
      return event;
    }

    const fileData = await client.file.downloadFile({ fileKey });
    const blob = new Blob([fileData]);
    const text = await blob.text();

    const lines = text.trim().split("\n");
    const header = lines[0].split(",");
    const labels = [];
    const data = [];

    for (let i = 1; i < lines.length; i++) {
      const [label, count] = lines[i].split(",");
      labels.push(label);
      data.push(Number(count));
    }

    const canvas = document.createElement("canvas");
    space.innerHTML = "";
    space.appendChild(canvas);

    new Chart(canvas, {
      type: "bar",
      data: {
        labels,
        datasets: [{
          label: header[1],
          data,
          backgroundColor: "#ffa500"
        }]
      },
      options: {
        responsive: true,
        plugins: {
          legend: { display: false },
          title: { display: true, text: `${header[0]} vs ${header[1]}` }
        }
      }
    });
  } catch (error) {
    space.innerText = "データの取得に失敗しました";
    console.error("エラー:", error);
  }

  return event;
});
