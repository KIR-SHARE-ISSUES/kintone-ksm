console.log("ok");

kintone.events.on('app.record.detail.show', async function(event) {
  const folderNumber = event.record['表示対象フォルダ'].value;

  const query = `フォルダ番号 = "${folderNumber}"`;
  const resp = await kintone.api(kintone.api.url('/k/v1/records', true), 'GET', {
    app: 23,
    query: query
  });

  if (resp.records.length === 0) {
    alert('該当フォルダが見つかりません');
    return;
  }

  const fileKey = resp.records[0]['添付ファイル'].value[0].fileKey;

  const fileResp = await kintone.api(kintone.api.url('/k/v1/file', true) + `?fileKey=${fileKey}`, 'GET', {});
  const csvText = new TextDecoder().decode(fileResp);
  const data = csv2Array(csvText);
  drawChart(data);
});

