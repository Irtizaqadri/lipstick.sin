const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');
const ffmpegPath = require('ffmpeg-static');

const rootDir = __dirname;
const imagesDir = path.join(rootDir, 'images');
const videosDir = path.join(rootDir, 'videos');
const framesDir = path.join(rootDir, 'frames');

console.log('1. Cleaning up image file names...');
if (fs.existsSync(imagesDir)) {
  const files = fs.readdirSync(imagesDir);
  files.forEach(file => {
    if (file.endsWith('.jpeg.jpeg')) {
      const oldPath = path.join(imagesDir, file);
      const newName = file.replace('.jpeg.jpeg', '.jpeg');
      const newPath = path.join(imagesDir, newName);
      fs.renameSync(oldPath, newPath);
      console.log(`Renamed: ${file} -> ${newName}`);
    }
  });
}

console.log('2. Setting up video files...');
const sourceVideo = path.join(videosDir, 'rose video.mp4');
const rawTargetVideo = path.join(rootDir, 'lipstick-story-raw.mp4');
const targetVideo = path.join(rootDir, 'lipstick-story.mp4');

if (fs.existsSync(sourceVideo)) {
  if (!fs.existsSync(rawTargetVideo)) {
    fs.copyFileSync(sourceVideo, rawTargetVideo);
    console.log(`Copied ${sourceVideo} to ${rawTargetVideo}`);
  }
}

console.log('3. Re-encoding video with keyframes (g=1)...');
try {
  const reencodeCmd = `"${ffmpegPath}" -y -i "${rawTargetVideo}" -vf "scale=960:-1" -movflags faststart -vcodec libx264 -crf 20 -g 1 -pix_fmt yuv420p "${targetVideo}"`;
  console.log('Running re-encode command...');
  execSync(reencodeCmd, { stdio: 'inherit' });
  console.log('Re-encode complete!');
} catch (err) {
  console.error('Re-encode error, falling back to original video:', err.message);
  if (fs.existsSync(rawTargetVideo) && !fs.existsSync(targetVideo)) {
    fs.copyFileSync(rawTargetVideo, targetVideo);
  }
}

console.log('4. Extracting frames to frames/ directory...');
if (!fs.existsSync(framesDir)) {
  fs.mkdirSync(framesDir, { recursive: true });
}

try {
  // Extracting frames at 20fps, scaled to 960 width
  const extractCmd = `"${ffmpegPath}" -y -i "${targetVideo}" -vf "fps=20,scale=960:-1" -q:v 4 "${path.join(framesDir, 'frame_%04d.jpg')}"`;
  console.log('Running frame extraction...');
  execSync(extractCmd, { stdio: 'inherit' });
  
  const frames = fs.readdirSync(framesDir).filter(f => f.startsWith('frame_') && f.endsWith('.jpg'));
  console.log(`Successfully extracted ${frames.length} frames!`);
} catch (err) {
  console.error('Frame extraction error:', err.message);
}

console.log('All asset processing completed successfully!');
