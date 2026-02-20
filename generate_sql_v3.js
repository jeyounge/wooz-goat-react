
import fs from 'fs';

const players = [
  { name: 'Michael Jordan', url: 'https://commons.wikimedia.org/wiki/Special:FilePath/Michael_Jordan_in_2014.jpg' },
  { name: 'LeBron James', url: 'https://commons.wikimedia.org/wiki/Special:FilePath/LeBron_James_-_51959723161.jpg' },
  { name: 'Lionel Messi', url: 'https://commons.wikimedia.org/wiki/Special:FilePath/Lionel-Messi-Argentina-2022-FIFA-World-Cup_%28cropped%29.jpg' },
  { name: 'Cristiano Ronaldo', url: 'https://commons.wikimedia.org/wiki/Special:FilePath/Cristiano_Ronaldo_2018.jpg' },
  { name: 'Pelé', url: 'https://commons.wikimedia.org/wiki/Special:FilePath/Pel%C3%A9_%281966%29.jpg' },
  { name: 'Xavi Hernandez', url: 'https://commons.wikimedia.org/wiki/Special:FilePath/Xavi_Hernandez_2012.jpeg' },
  { name: 'Luka Modric', url: 'https://commons.wikimedia.org/wiki/Special:FilePath/Luka_Modric_Interview_2021_%28cropped%29.jpg' },
  { name: 'Sergio Ramos', url: 'https://commons.wikimedia.org/wiki/Special:FilePath/Sergio_Ramos_2018_Russia_2.jpg' },
  { name: 'Franz Beckenbauer', url: 'https://commons.wikimedia.org/wiki/Special:FilePath/Franz_Beckenbauer_1977.jpg' },
  { name: 'Manuel Neuer', url: 'https://commons.wikimedia.org/wiki/Special:FilePath/Manuel_Neuer_2018.jpg' },
  { name: 'Gianluigi Buffon', url: 'https://commons.wikimedia.org/wiki/Special:FilePath/Gianluigi_Buffon_%2831779361633%29.jpg' },
  { name: 'Lev Yashin', url: 'https://commons.wikimedia.org/wiki/Special:FilePath/Lev_Yashin.jpg' }
];

async function generateSQL() {
  let sqlContent = `-- [선수 이미지 업데이트 스크립트 v3]
-- 리다이렉트 없는 직접적인 정적 URL(upload.wikimedia.org)을 사용하여 이미지 로딩 실패를 방지합니다.

`;

  for (const p of players) {
    try {
      const response = await fetch(p.url, { 
        method: 'HEAD', 
        redirect: 'follow',
        headers: {
            'User-Agent': 'Bot'     
        }
      });
      
      const finalUrl = response.url;
      console.log(`Resolved ${p.name}: ${finalUrl}`);
      
      sqlContent += `-- ${p.name}\nUPDATE public.players \nSET image_url = '${finalUrl}' \nWHERE name = '${p.name}';\n\n`;
      
      // Delay to avoid rate limits
      await new Promise(r => setTimeout(r, 1000));
    } catch (error) {
      console.error(`Error resolving ${p.name}: ${error.message}`);
      // Fallback to original if failed
      sqlContent += `-- ${p.name} (Resolution Failed - Using Original)\nUPDATE public.players \nSET image_url = '${p.url}' \nWHERE name = '${p.name}';\n\n`;
    }
  }

  fs.writeFileSync('update_player_images_v3.sql', sqlContent);
  console.log('SQL file generated: update_player_images_v3.sql');
}

generateSQL();
