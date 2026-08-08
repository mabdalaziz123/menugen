import { resolveAssetUrl, getServerOrigin } from './apiBase';

export const getMediaUrl = (path) => resolveAssetUrl(path);

export { getServerOrigin };
export default getServerOrigin;
