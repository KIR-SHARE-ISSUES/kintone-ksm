console.log("ok");

// CSVを配列に変換する関数
function csv2Array(str) {
  const csvData = [];
  const lines = str.trim().split("\n");
  for (let line of lines) {
    csvData.push(line.split(","));
  }
  return csvData;
}

// グラフを描画する関数
function drawChart(data) {
  const container = kintone.app.record.getSpaceElement('chart_space');
  if (!container) return;

  container.innerHTML = ''; // 前のグラフを消す

  const canvas = document.createElement('canvas');
  canvas.id = 'myChart';
  canvas.width = 400;
  canvas.height = 300;
  container.appendChild(canvas);

  const ctx = canvas.getContext('2d');

  const header = data[0]; // ヘッダー行
  const labelIndex = 0;
  const valueIndex = 1;

  const labels = data.slice(1).map(row => row[labelIndex]);
  const values = data.slice(1).map(row => Number(row[valueIndex]));

  new Chart(ctx, {
    type: 'bar',
    data: {
      labels: labels,
      datasets: [{
        label: header[valueIndex], // 件数などのタイトル
        data: values,
        backgroundColor: 'rgba(75, 192, 192, 0.6)'
      }]
    },
    options: {
      responsive: true,
      scales: {
        y: { beginAtZero: true }
      }
    }
  });
}

// 詳細画面でフォルダ管理アプリからCSV取得 → グラフ表示
kintone.events.on('app.record.detail.show', async function(event) {
  const client = new KintoneRestAPIClient();
  const folderNumber = event.record['フォルダ番号'].value;
  const targetAppId = kintone.app.getLookupTargetAppId('フォルダ番号');

  const res = await client.record.getRecords({
    app: targetAppId,
    query: `フォルダ番号 = "${folderNumber}"`
  });

  if (res.records.length === 0) {
    alert('該当フォルダが見つかりません');
    return;
  }

  const fileKey = res.records[0]['添付ファイル'].value[0].fileKey;
  const fileResp = await kintone.api(kintone.api.url('/k/v1/file', true) + `?fileKey=${fileKey}`, 'GET', {});
  const csvText = new TextDecoder().decode(fileResp);
  const data = csv2Array(csvText);
  drawChart(data);
});
