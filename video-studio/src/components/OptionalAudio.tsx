import {Audio} from '@remotion/media';
import {getStaticFiles, staticFile} from 'remotion';

/** Keep the animation playable in a fresh clone before narration is generated. */
export function OptionalAudio({file}: {file: string}) {
  const asset = getStaticFiles()?.find(({name}) => name === file);
  return asset ? <Audio src={asset.src || staticFile(file)} /> : null;
}
