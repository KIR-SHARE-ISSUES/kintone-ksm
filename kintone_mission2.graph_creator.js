console.log("tt");

(function () {
  "use strict";
  kintone.events.on("app.record.detail.show", function (event) {
    fetchAndDrawGraph();
    return event;
  });
})();

(function() {
    'use strict';
    kintone.events.on('app.record.detail.show', function(event) {
        fetchAndDrawGraph(event);
        return event;
    });

    function fetchAndDrawGraph(event) {
        const record = event.record;

        const attachedFileField = record['添付ファイル']; 
        const graphSpaceContainer = document.getElementById('graph_space'); 
        
        if (!graphSpaceContainer) {
            console.error('グラフ描画用のスペースが見つかりません。スペースフィールドの要素IDを確認してください。');
            return;
        }
        if (!attachedFileField.value || attachedFileField.value.length === 0) {
            graphSpaceContainer.innerText = 'データファイルが見つかりません。';
            return;
        }

        const fileKey = attachedFileField.value[0].fileKey;
        const graphTitle = record['グラフタイトル'].value || 'グラフ'; // グラフタイトルを取得
        
        if (fileKey) {
            downloadFile(fileKey, graphSpaceContainer, graphTitle);
        }
    }

    function downloadFile(fileKey, graphContainer, title) {

        kintone.api(
            kintone.api.url('/k/v1/file', true),
            'GET',
            { fileKey: fileKey },
            function(resp) {
                const reader = new FileReader();
                
                reader.onload = function() {
                    const csvText = reader.result;
                    try {
                        const chartData = parseCSVData(csvText, title);
                        drawChart(graphContainer, chartData);
                    } catch (e) {
                        console.error('データ解析またはグラフ描画中にエラーが発生しました:', e);
                        graphContainer.innerText = `エラー: データ解析に失敗しました。ファイル形式を確認してください。`;
                    }
                };
                
                // エラーハンドリング
                reader.onerror = function(e) {
                    console.error('ファイルの読み込み中にエラーが発生しました:', e);
                    graphContainer.innerText = `エラー: ファイル内容の読み込みに失敗しました。`;
                };

                reader.readAsText(resp);

            },
            function(error) {
                // ダウンロード失敗時の処理（権限不足やファイルが存在しない場合など）
                console.error('File Download Failed:', error);
                graphContainer.innerText = `エラー: ファイルダウンロードに失敗しました。権限やファイルキーを確認してください。`;
            }
        );
    }
    
    //Chart.js用のデータ形式に変換する
    function parseCSVData(csvText, title) {
        const lines = csvText.trim().split('\n');
        const labels = [];
        const data = [];
        
        for (let i = 1; i < lines.length; i++) {
            const line = lines[i].trim();
            if (!line) continue;

            const parts = line.split(',');
            if (parts.length >= 2) {
                // 1列目をラベル（横軸）、2列目をデータ（値）として取得
                labels.push(parts[0].trim());
                data.push(parseFloat(parts[1].trim()));
            }
        }
        return {
            labels: labels,
            datasets: [{
                label: title,
                data: data,
                backgroundColor: 'rgba(75, 192, 192, 0.5)',
                borderColor: 'rgba(75, 192, 192, 1)',
                borderWidth: 1
            }]
        };
    }

    function drawChart(container, chartData) {
        container.innerHTML = `<canvas id="kintoneGraphCanvas" style="max-width: 100%;"></canvas>`;
        
        const ctx = document.getElementById('kintoneGraphCanvas').getContext('2d');
        
        new Chart(ctx, {
            type: 'bar',
            data: chartData,
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    title: {
                        display: true,
                        text: chartData.datasets[0].label
                    }
                },
                scales: {
                    y: {
                        beginAtZero: true,
                        title: { display: true, text: '値' }
                    }
                }
            }
        });
    }

})();
