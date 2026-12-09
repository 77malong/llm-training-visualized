import {Composition, Folder} from 'remotion';
import {H100ConnectivityCudaV6, h100CudaVoiceOptimizedDuration} from './episodes/h100/H100Connectivity';
import {AllReduceV4} from './episodes/communication/AllReduceV4';
import {RecursiveDoubling} from './episodes/communication/RecursiveDoubling';
import {SendRecv} from './episodes/communication/SendRecv';
import {DoubleTreeTwoValues, RingTwoValues, TreeTwoValues, twoValueExtraFrames} from './episodes/communication/TwoValueCollectives';
import allReduceTimeline from '../content/E02/communication/allreduce-v4-timeline.json';
import doubleTreeTimeline from '../content/E02/communication/double-tree-timeline.json';
import recursiveDoublingTimeline from '../content/E02/communication/recursive-doubling-v1-timeline.json';
import ringTimeline from '../content/E02/communication/ring-v6-timeline.json';
import sendRecvTimeline from '../content/E02/communication/send-recv-v1-timeline.json';
import treeTimeline from '../content/E02/communication/tree-v5-timeline.json';

const format = {width: 1920, height: 1080, fps: 30};

export const RemotionRoot = () => (
  <>
    <Folder name="显卡硬件">
      <Composition id="E02-H100-Connectivity-Cuda-v6" component={H100ConnectivityCudaV6}
        durationInFrames={h100CudaVoiceOptimizedDuration} {...format} />
    </Folder>
    <Folder name="通信操作">
      <Composition id="E02-SendRecv-v1" component={SendRecv}
        durationInFrames={sendRecvTimeline.frames} {...format} />
      <Composition id="E02-AllReduce-v4" component={AllReduceV4}
        durationInFrames={allReduceTimeline.frames} {...format} />
    </Folder>
    <Folder name="归约算法">
      <Composition id="E02-Tree-v5" component={TreeTwoValues}
        durationInFrames={treeTimeline.frames + twoValueExtraFrames} {...format} />
      <Composition id="E02-RecursiveDoubling-v1" component={RecursiveDoubling}
        durationInFrames={recursiveDoublingTimeline.frames} {...format} />
      <Composition id="E02-Ring-v6" component={RingTwoValues}
        durationInFrames={ringTimeline.frames + twoValueExtraFrames} {...format} />
      <Composition id="E02-DoubleTree-v4" component={DoubleTreeTwoValues}
        durationInFrames={doubleTreeTimeline.frames + twoValueExtraFrames} {...format} />
    </Folder>
  </>
);
