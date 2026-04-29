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
  const genresRaw = topMain.genres;

  const genresLabel = genresRaw.map(g => {
    if (g.length > 12) {
      const words = g.split(" ");
      const mid = Math.ceil(words.length / 2);
      return words.slice(0, mid).join(" ") + "<br>" + words.slice(mid).join(" ");
    }
    return g;
  });

  const mainData = genresRaw.map(g => grouped[g]?.main || 0);
  const extraData = genresRaw.map(g => grouped[g]?.extra || 0);
  const compData = genresRaw.map(g => grouped[g]?.comp || 0);

  // 3 TRACE DARI AWAL
  let data = [
    {
      x: genresLabel,
      y: mainData,
      type: 'bar',
      name: 'Main Story',
      text: [],
      textposition: "inside",
      textfont: { color: "white" },
      visible: true
    },
    {
      x: genresLabel,
      y: extraData,
      type: 'bar',
      name: 'Main + Sides',
      text: [],
      textposition: "inside",
      textfont: { color: "white" },
      visible: false,
      marker: { color: '#ff7f0e' }
    },
    {
      x: genresLabel,
      y: compData,
      type: 'bar',
      name: 'Completionist',
      text: [],
      textposition: "inside",
      textfont: { color: "white" },
      visible: false,
      marker: { color: '#2ca02c' }
    }
  ];

  let layout = {
    title: "Top 10 genre berdasarkan penyelesaian Main Story saja",
    barmode: "group",

    xaxis: {
      tickangle: 0
    },

    yaxis: {
      title: "Rata-rata Waktu (Jam)"
    },

    legend: {
      x: 0,
      y: -0.2,
      xanchor: "left",
      yanchor: "top",
      orientation: "h"
    },

    updatemenus: [{
      type: "buttons",
      direction: "right",
      x: 0.5,
      y: -0.4,
      xanchor: "center",

      buttons: [

        // MAIN STORY
        {
          label: "Main Story",
          method: "update",
          args: [
            { visible: [true, false, false] },
            { title: "Top 10 genre berdasarkan penyelesaian Main Story saja" }
          ]
        },

        // MAIN + SIDES
        {
          label: "Main + Sides",
          method: "update",
          args: [
            { visible: [false, true, false] },
            { title: "Top 10 genre berdasarkan penyelesaian Main Story + Side Quests" }
          ]
        },

        // COMPLETIONIST
        {
          label: "Completionist",
          method: "update",
          args: [
            { visible: [false, false, true] },
            { title: "Top 10 genre berdasarkan penyelesaian Complete 100%" }
          ]
        },

        // COMPARE ALL
        {
          label: "Compare All",
          method: "update",
          args: [
            { visible: [true, true, true] },
            {
              title: "Perbandingan semua kategori penyelesaian",
              barmode: "group"
            }
          ]
        }

      ]
    }]
  };

  Plotly.newPlot("chart", data, layout, { responsive: true });
  
  document.getElementById("toggleText").addEventListener("change", function() {
    const show = this.checked;

    Plotly.restyle("chart", {
      text: show ? [
        mainData.map(v => v.toFixed(1)),
        extraData.map(v => v.toFixed(1)),
        compData.map(v => v.toFixed(1))
      ] : [[], [], []]
    });
  });
}