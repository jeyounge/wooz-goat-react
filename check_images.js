
const urls = [
  'https://upload.wikimedia.org/wikipedia/commons/a/ae/Michael_Jordan_in_Lipofsky.jpg',
  'https://upload.wikimedia.org/wikipedia/commons/c/cf/LeBron_James_crop_2020.jpg',
  'https://upload.wikimedia.org/wikipedia/commons/b/b4/Lionel-Messi-Argentina-2022-FIFA-World-Cup_%28cropped%29.jpg',
  'https://upload.wikimedia.org/wikipedia/commons/d/d7/Cristiano_Ronaldo_playing_for_Al_Nassr_FC_against_Persepolis_at_Azadi_Stadium%2C_19_September_2023_%28cropped%29.jpg',
  'https://upload.wikimedia.org/wikipedia/commons/f/fe/Pel%C3%A9_%281966%29.jpg',
  'https://upload.wikimedia.org/wikipedia/commons/2/23/Xavi_Hernandez_2012.jpeg',
  'https://upload.wikimedia.org/wikipedia/commons/b/bf/Luka_Modric_Interview_2021_%28cropped%29.jpg',
  'https://upload.wikimedia.org/wikipedia/commons/6/6f/Sergio_Ramos_2018_Russia_2.jpg',
  'https://upload.wikimedia.org/wikipedia/commons/0/07/Franz_Beckenbauer_1977.jpg',
  'https://upload.wikimedia.org/wikipedia/commons/c/c2/Manuel_Neuer_2018.jpg',
  'https://upload.wikimedia.org/wikipedia/commons/d/d3/Gianluigi_Buffon_%2831779361633%29.jpg',
  'https://upload.wikimedia.org/wikipedia/commons/5/5a/Lev_Yashin_1965.jpg'
];

async function checkUrls() {
  for (const url of urls) {
    try {
      const response = await fetch(url, { method: 'HEAD' });
      console.log(`${response.status} - ${url.split('/').pop()}`);
    } catch (error) {
      console.log(`ERROR - ${url.split('/').pop()}: ${error.message}`);
    }
  }
}

checkUrls();
