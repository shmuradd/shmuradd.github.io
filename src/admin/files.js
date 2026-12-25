export const IMAGE_TYPES = ['jpg', 'jpeg', 'png', 'webp', 'svg']
export const MEDIA_TYPES = [...IMAGE_TYPES, 'gif', 'mp4', 'webm']

const MAX_MB = 25
const MAX_WIDTH = 1600

/** Checks a picked file, shrinks large photos, and chooses its path in the site. */
export async function prepareUpload(file, { types, target, name }) {
  const ext = file.name.split('.').pop().toLowerCase()
  if (!types.includes(ext)) throw new Error(`Choose one of these file types: ${types.join(', ')}.`)
  const blob = ['jpg', 'jpeg', 'png', 'webp'].includes(ext) ? await shrink(file) : file
  const size = blob.size / 1024 / 1024
  if (size > MAX_MB) {
    throw new Error(`This file is ${size.toFixed(0)} MB and the limit is ${MAX_MB} MB. Compress it or trim the clip.`)
  }
  // A new name for every upload means visitors never see an old cached version.
  const path = target ?? `assets/media/${slug(name)}-${Date.now().toString(36)}.${ext}`
  return { path, blob }
}

const slug = (text) =>
  text.normalize('NFKD').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40) || 'file'

async function shrink(file) {
  let bitmap
  try {
    bitmap = await createImageBitmap(file)
  } catch {
    throw new Error('This image could not be read. Try exporting it again as JPG or PNG.')
  }
  if (bitmap.width <= MAX_WIDTH) return file
  const canvas = document.createElement('canvas')
  canvas.width = MAX_WIDTH
  canvas.height = Math.round((bitmap.height * MAX_WIDTH) / bitmap.width)
  canvas.getContext('2d').drawImage(bitmap, 0, 0, canvas.width, canvas.height)
  const smaller = await new Promise((resolve) => canvas.toBlob(resolve, file.type, 0.86))
  // Some browsers cannot write WebP and return PNG instead; keep the original then.
  return smaller?.type === file.type && smaller.size < file.size ? smaller : file
}
