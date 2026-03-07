const MAX_IMAGE_SIZE = 5 * 1024 * 1024; // 5 MB
const MAX_AUDIO_SIZE = 20 * 1024 * 1024; // 20 MB
const ALLOWED_IMAGE_TYPES = /^image\/(jpeg|png|webp|gif)$/;
const ALLOWED_AUDIO_TYPES = /^audio\/(mpeg|mp4|ogg|wav|webm|aac|x-m4a)$/;

export {
  MAX_IMAGE_SIZE,
  MAX_AUDIO_SIZE,
  ALLOWED_IMAGE_TYPES,
  ALLOWED_AUDIO_TYPES,
};
