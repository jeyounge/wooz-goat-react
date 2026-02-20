
const urls = [
  'https://commons.wikimedia.org/wiki/Special:FilePath/Michael_Jordan_in_2014.jpg',
  'https://commons.wikimedia.org/wiki/Special:FilePath/LeBron_James_-_51959723161.jpg',
  'https://commons.wikimedia.org/wiki/Special:FilePath/Lionel-Messi-Argentina-2022-FIFA-World-Cup_%28cropped%29.jpg',
  'https://commons.wikimedia.org/wiki/Special:FilePath/Cristiano_Ronaldo_2018.jpg',
  'https://commons.wikimedia.org/wiki/Special:FilePath/Pel%C3%A9_%281966%29.jpg',
  'https://commons.wikimedia.org/wiki/Special:FilePath/Xavi_Hernandez_2012.jpeg',
  'https://commons.wikimedia.org/wiki/Special:FilePath/Luka_Modric_Interview_2021_%28cropped%29.jpg',
  'https://commons.wikimedia.org/wiki/Special:FilePath/Sergio_Ramos_2018_Russia_2.jpg',
  'https://commons.wikimedia.org/wiki/Special:FilePath/Franz_Beckenbauer_1977.jpg',
  'https://commons.wikimedia.org/wiki/Special:FilePath/Manuel_Neuer_2018.jpg',
  'https://commons.wikimedia.org/wiki/Special:FilePath/Gianluigi_Buffon_%2831779361633%29.jpg',
  'https://commons.wikimedia.org/wiki/Special:FilePath/Lev_Yashin.jpg'
];

async function resolveRedirects() {
  for (const url of urls) {
    try {
      // Use a browser-like user agent to avoid some rate limits or blocks
      const response = await fetch(url, { 
        method: 'HEAD', 
        redirect: 'manual',
        headers: {
            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36'
        }
      });
      
      if (response.status >= 300 && response.status < 400) {
        const location = response.headers.get('location');
        console.log(`RESOLVED: ${url.split('/').pop()} -> ${location}`);
      } else {
        console.log(`STATUS ${response.status}: ${url.split('/').pop()}`);
      }
      
      // Wait a bit to be polite
      await new Promise(r => setTimeout(r, 1000));
    } catch (error) {
      console.log(`ERROR - ${url.split('/').pop()}: ${error.message}`);
    }
  }
}

resolveRedirects();
