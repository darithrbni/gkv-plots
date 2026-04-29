// INI BUAT PARSING DATASET CSV
Papa.parse("hltb_dataset.csv", {
  download: true,
  header: true,
  dynamicTyping: true,
  skipEmptyLines: true,

  complete: function(results) {
    const data = results.data;

    const grouped = groupByGenre(data);

    const topMain = getTop10(grouped, "main");
    const topExtra = getTop10(grouped, "extra");
    const topComp = getTop10(grouped, "comp");

    drawPlot(topMain, topExtra, topComp, grouped);
  }
});

// FUNGSI BUAT GROUPING DATA BERDASARKAN GENRE DAN WAKTU
function groupByGenre(data) {
  let result = {};

  data.forEach(row => {
    let genre = row.genres;
    if (!genre) return;

    genre = genre.split(",")[0].trim();

    let main = row.main_story;
    let extra = row.main_plus_sides;
    let comp = row.completionist;

    if (!main || !extra || !comp) return;

    if (!result[genre]) {
      result[genre] = { main: 0, extra: 0, comp: 0, count: 0 };
    }

    result[genre].main += main;
    result[genre].extra += extra;
    result[genre].comp += comp;
    result[genre].count += 1;
  });

  Object.keys(result).forEach(g => {
    result[g].main /= result[g].count;
    result[g].extra /= result[g].count;
    result[g].comp /= result[g].count;
  });

  return result;
}


// FUNGSI AMBIL TOP 10 DARI DATA
function getTop10(grouped, key) {
  let arr = Object.keys(grouped).map(g => ({
    genre: g,
    value: grouped[g][key]
  }));

  arr.sort((a, b) => b.value - a.value);
  arr = arr.slice(0, 10);

  return {
    genres: arr.map(x => x.genre),
    values: arr.map(x => x.value)
  };
}

// FUNGSI MENGGAMBAR PLOT
function drawPlot(topMain, topExtra, topComp, grouped) {

  // Pakai GENRE dari MAIN STORY sebagai acuan top 10
  const genres = topMain.genres;

  const mainData = genres.map(g => grouped[g]?.main || 0);
  const extraData = genres.map(g => grouped[g]?.extra || 0);
  const compData = genres.map(g => grouped[g]?.comp || 0);

  // 3 TRACE DARI AWAL
  let data = [
    {
      x: genres,
      y: mainData,
      type: 'bar',
      name: 'Main Story',
      visible: true
    },
    {
      x: genres,
      y: extraData,
      type: 'bar',
      name: 'Main + Sides',
      visible: false,
      marker: { color: '#ff7f0e' }
    },
    {
      x: genres,
      y: compData,
      type: 'bar',
      name: 'Completionist',
      visible: false,
      marker: { color: '#2ca02c' }
    }
  ];

  let layout = {
    title: "Top 10 Genres - Main Story",
    barmode: "group",

    updatemenus: [{
      type: "buttons",
      direction: "right",
      x: 0.5,
      y: -0.5,
      xanchor: "center",

      buttons: [

        // MAIN STORY
        {
          label: "Main Story",
          method: "update",
          args: [
            { visible: [true, false, false] },
            { title: "Top 10 Genres - Main Story" }
          ]
        },

        // MAIN + SIDES
        {
          label: "Main + Sides",
          method: "update",
          args: [
            { visible: [false, true, false] },
            { title: "Top 10 Genres - Main + Sides" }
          ]
        },

        // COMPLETIONIST
        {
          label: "Completionist",
          method: "update",
          args: [
            { visible: [false, false, true] },
            { title: "Top 10 Genres - Completionist" }
          ]
        },

        // COMPARE ALL
        {
          label: "Compare All",
          method: "update",
          args: [
            { visible: [true, true, true] },
            {
              title: "Comparison of All Playtimes",
              barmode: "group"
            }
          ]
        }

      ]
    }]
  };

  Plotly.newPlot("chart", data, layout, { responsive: true });
}