#!/bin/bash
set -e

cd /Users/wahfung/Desktop/works-6849/3950/frontend

echo "Creating asset directories..."
mkdir -p assets/css
mkdir -p assets/webfonts
mkdir -p assets/js/mediapipe

echo "Downloading Tailwind CSS..."
curl -sL -o assets/css/tailwind.min.css "https://cdn.jsdelivr.net/npm/tailwindcss@2.2.19/dist/tailwind.min.css"

echo "Downloading FontAwesome..."
curl -sL -o assets/css/all.min.css "https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css"
for font in fa-brands-400.woff2 fa-brands-400.ttf fa-regular-400.woff2 fa-regular-400.ttf fa-solid-900.woff2 fa-solid-900.ttf; do
    curl -sL -o "assets/webfonts/$font" "https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/webfonts/$font"
done

echo "Downloading MediaPipe via npm..."
npm init -y
npm install @mediapipe/pose @mediapipe/camera_utils @mediapipe/drawing_utils
cp -r node_modules/@mediapipe/pose assets/js/mediapipe/
cp -r node_modules/@mediapipe/camera_utils assets/js/mediapipe/
cp -r node_modules/@mediapipe/drawing_utils assets/js/mediapipe/

rm -rf node_modules package.json package-lock.json

echo "Done"
