export interface ImageFile {
  name: string;
  dataUrl: string;
  base64: string;
  mimeType: string;
}

export interface EditedImageResult {
  imageUrl: string;
  text: string;
}
