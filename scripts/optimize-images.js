import sharp from 'sharp';
import fs from 'fs';

async function run() {
  try {
    if (fs.existsSync('public/emission.png')) {
      await sharp('public/emission.png')
        .webp({ quality: 80 })
        .toFile('public/emission.webp');
      console.log('✅ Successfully optimized emission.png to emission.webp');
    } else {
      console.error('❌ public/emission.png not found');
    }
  } catch (err) {
    console.error('❌ Error optimizing image:', err);
  }
}

run();
