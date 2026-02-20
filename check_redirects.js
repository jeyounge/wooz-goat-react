
const urls = [
  'https://commons.wikimedia.org/wiki/Special:FilePath/Michael_Jordan_in_2014.jpg',
  'https://commons.wikimedia.org/wiki/Special:FilePath/LeBron_James_-_51959723161.jpg',
  'https://commons.wikimedia.org/wiki/Special:FilePath/Cristiano_Ronaldo_2018.jpg',
  'https://commons.wikimedia.org/wiki/Special:FilePath/Lev_Yashin.jpg'
];

async function checkRedirects() {
  for (const url of urls) {
    try {
      const response = await fetch(url, { method: 'HEAD', redirect: 'follow' });
      console.log(`${response.status} - ${url.split('/').pop()}`);
    } catch (error) {
      console.log(`ERROR - ${url.split('/').pop()}: ${error.message}`);
    }
  }
}

checkRedirects();
