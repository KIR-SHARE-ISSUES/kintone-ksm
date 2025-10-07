console.log("ｋｋｋ");

(function() {
    'use strict';
    
    const EVENTS = [
        'app.record.detail.show', 
        'app.record.create.show',
        'app.record.edit.show',
        'app.record.create.change.フォルダ番号',
        'app.record.edit.change.フォルダ番号'
    ];
    
    kintone.events.on(EVENTS, function(event) {
        fetchAndDrawGraph(event);
        return event;
    });

    function fetchAndDrawGraph(event) {
        const record = event.record;
        
        const ATTACHMENT_FIELD_CODE = '添付ファイル';
        const TITLE_FIELD_CODE = 'グラフタイトル';
        const SPACE_ELEMENT_ID = 'graph_space';
        
        const attachedFileField = record[ATTACHMENT_FIELD_CODE]; 
        const graphSpaceContainer = document.getElementById(SPACE_ELEMENT_ID);
        const graphTitle = record[TITLE_FIELD_CODE].value || 'データグラフ';
        
        if (!graphSpaceContainer) {
            console.warn('グラフ描画用のスペースフィールドが見つかりません。');
            return;
        }

        if (!attachedFileField.value || attachedFileField.value.length === 0) {
            graphSpaceContainer.innerHTML = '<p class="text-center text-gray-500">グラフデータがありません。フォルダ番号を指定してください。</p>';
            return;
        }

        const fileKey = attachedFileField.value[0].fileKey;
        
        if (fileKey) {
            downloadFile(fileKey, graphSpaceContainer, graphTitle); 
        }
    }

    function downloadFile(fileKey, graphContainer, title) {
        graphContainer.innerHTML = '<p class="text-center text-blue-500">ファイルをダウンロード中...</p>';
        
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
                        graphContainer.innerHTML = `<p class="text-center text-red-500">エラー: データの解析に失敗しました。ファイル形式が不正です。</p>`;
                    }
                };
                
                reader.onerror = function(e) {
                    console.error('ファイルの読み込み中にエラーが発生しました:', e);
                    graphContainer.innerHTML = `<p class="text-center text-red-500">エラー: ファイル内容の読み込みに失敗しました。</p>`;
                };

                reader.readAsText(resp);

            },
            function(error) {
                console.error('File Download Failed:', error);
                graphContainer.innerHTML = `<p class="text-center text-red-500">エラー: ファイルダウンロードに失敗しました。権限を確認してください。</p>`;
            }
        );
    }
    
    function parseCSVData(csvText, title) {
        const lines = csvText.trim().split('\n');
        const labels = [];
        const data = [];
        
        for (let i = 1; i < lines.length; i++) {
            const line = lines[i].trim();
            if (!line) continue;

            const parts = line.split(',');
            if (parts.length >= 2) {
                labels.push(parts[0].trim());
                data.push(parseFloat(parts[1].trim())); 
            }
        }
        
        return {
            labels: labels,
            datasets: [{
                label: title,
                data: data,
                backgroundColor: 'rgba(54, 162, 235, 0.7)',
                borderColor: 'rgba(54, 162, 235, 1)',
                borderWidth: 1
            }]
        };
    }


    function drawChart(container, chartData) {
        container.innerHTML = `<canvas id="kintoneGraphCanvas" style="max-width: 100%; height: 400px;"></canvas>`;
        
        const ctx = document.getElementById('kintoneGraphCanvas').getContext('2d');
        
        new Chart(ctx, {
            type: 'bar',
            data: chartData,
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        display: false
                    },
                    title: {
                        display: true,
                        text: chartData.datasets[0].label,
                        font: { size: 16 }
                    }
                },
                scales: {
                    y: {
                        beginAtZero: true
                    }
                }
            }
        });
    }

})();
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

