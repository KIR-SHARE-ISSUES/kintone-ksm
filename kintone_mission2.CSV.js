console.log("ok");

function csv2Array(str) {
  const csvData = [];
  const lines = str.trim().split("\n");
  for (let line of lines) {
    csvData.push(line.split(","));
  }
  return csvData;
}

