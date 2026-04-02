export type UploadableImage = {
  uri: string;
  name: string;
  type: string;
};

export interface ICategoryUpdateRequest {
  id: string;
  name?: string;
  description?: string;
  image?: UploadableImage | null;
}
