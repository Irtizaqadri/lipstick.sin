const fs = require('fs');
const path = require('path');

const rootDir = __dirname;
const videosDir = path.join(rootDir, 'videos');
const sourceVideo = path.join(videosDir, 'rose video.mp4');

if (fs.existsSync(sourceVideo)) {
  const videoCopies = [
    'lipstick-v01-rose-awakens-opens.mp4',
    'lipstick-v02-rose-full-bloom.mp4',
    'lipstick-v03-petals-release.mp4',
    'lipstick-v04-pigment-forms.mp4',
    'lipstick-v05-lipstick-sets.mp4',
    'lipstick-v06-hand-picks-up.mp4',
    'lipstick-v07-pickup-and-apply.mp4',
    'lipstick-v08-lipstick-applied.mp4',
    'lipstick-story.mp4'
  ];

  videoCopies.forEach(name => {
    const dest = path.join(videosDir, name);
    if (!fs.existsSync(dest)) {
      fs.copyFileSync(sourceVideo, dest);
      console.log(`Created video copy: ${name}`);
    }
  });

  const rootStory = path.join(rootDir, 'lipstick-story.mp4');
  if (!fs.existsSync(rootStory)) {
    fs.copyFileSync(sourceVideo, rootStory);
  }
}

console.log('Video files ready!');
