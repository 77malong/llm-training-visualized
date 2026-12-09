import {H100OpeningSample, h100OpeningFrames, h100OpeningV2Frames} from './episodes/H100OpeningSample';
import {H100OpeningOverview,H100OpeningOverviewV2} from './episodes/H100OpeningOverview';
import {H100FourNodeOverview} from './episodes/H100FourNodeOverview';
import {H100Connectivity, H100ConnectivityHierarchy, H100ConnectivityCuda, H100ConnectivityCudaV2, H100ConnectivityCudaV3, H100ConnectivityCudaV4, H100ConnectivityCudaV5, H100ConnectivityCudaV6, h100ConnectivityDuration, h100ConnectivityHierarchyDuration, h100ConnectivityCudaDuration, h100CudaTeachingDuration, h100CudaVoiceOptimizedDuration} from './episodes/H100Connectivity';
import {H100LessonV4} from './episodes/H100LessonV4';
import h100LessonV4Timeline from '../content/E02/h100-lesson-v4-timeline.json';
import {H100LessonV5} from './episodes/H100LessonV5';
import h100LessonV5Timeline from '../content/E02/h100-lesson-v5-timeline.json';
import {H100LessonV6} from './episodes/H100LessonV6';
import h100LessonV6Timeline from '../content/E02/h100-lesson-v6-timeline.json';
import {H100LessonV7} from './episodes/H100LessonV7';
import h100LessonV7Timeline from '../content/E02/h100-lesson-v7-timeline.json';
import {H100LessonV8} from './episodes/H100LessonV8';
import h100LessonV8Timeline from '../content/E02/h100-lesson-v8-timeline.json';
import {H100LessonV9} from './episodes/H100LessonV9';
import {H100LessonV10} from './episodes/H100LessonV10';
import {H100LessonLocal} from './episodes/H100LessonLocal';
import {H100LessonYunxiLocal} from './episodes/H100LessonYunxiLocal';
import {H100LessonYunxiV2} from './episodes/H100LessonYunxiV2';
import {H100LessonYunxiV3} from './episodes/H100LessonYunxiV3';
import h100LessonYunxiV3Timeline from '../content/E02/h100-lesson-yunxi-v3-timeline.json';
import h100LessonYunxiV2Timeline from '../content/E02/h100-lesson-yunxi-v2-timeline.json';
import h100LessonYunxiLocalTimeline from '../content/E02/h100-lesson-yunxi-local-timeline.json';
import h100LessonLocalTimeline from '../content/E02/h100-lesson-local-timeline.json';
import h100LessonV10Timeline from '../content/E02/h100-lesson-v10-timeline.json';
import h100LessonV9Timeline from '../content/E02/h100-lesson-v9-timeline.json';
import {H100LessonV3} from './episodes/H100LessonV3';
import h100LessonV3Timeline from '../content/E02/h100-lesson-v3-timeline.json';
import {H100LessonV2} from './episodes/H100LessonV2';
import h100LessonV2Timeline from '../content/E02/h100-lesson-v2-timeline.json';
import {H100Lesson} from './episodes/H100Lesson';
import h100LessonTimeline from '../content/E02/h100-lesson-v1-timeline.json';
import {H100OverviewV7} from './episodes/H100OverviewV7';
import {H100OverviewV6} from './episodes/H100OverviewV6';
import {H100OverviewV5} from './episodes/H100OverviewV5';
import {H100OverviewV4} from './episodes/H100OverviewV4';
import {H100OverviewV3} from './episodes/H100OverviewV3';
import {H100OverviewV2} from './episodes/H100OverviewV2';
import {H100Overview} from './episodes/H100Overview';
import {GpuBasics} from './episodes/GpuBasics';
import gpuBasicsTimeline from '../content/E02/gpu-basics-v1-timeline.json';
import {SendRecv} from './episodes/SendRecv';
import sendRecvTimeline from '../content/E02/send-recv-v1-timeline.json';
import {RecursiveDoubling} from './episodes/RecursiveDoubling';
import recursiveDoublingTimeline from '../content/E02/recursive-doubling-v1-timeline.json';
import {TreeTwoValues,RingTwoValues,DoubleTreeTwoValues,twoValueExtraFrames} from './episodes/TwoValueCollectives';
import treeTwoValueTimeline from '../content/E02/tree-v5-timeline.json';
import ringTwoValueTimeline from '../content/E02/ring-v6-timeline.json';
import {TreeCostUpgrade,RingCostUpgrade,DoubleTreeCostUpgrade,costExtraFrames} from './episodes/CollectiveCostUpgrade';
import {DoubleTreeEvidence} from './episodes/DoubleTreeEvidence';
import DoubleTreeEvidenceTimeline from '../content/E02/double-tree-v2-timeline.json';
import {RingEvidence} from './episodes/RingEvidence';
import RingEvidenceTimeline from '../content/E02/ring-v4-timeline.json';
import {TreeEvidence} from './episodes/TreeEvidence';
import TreeEvidenceTimeline from '../content/E02/tree-v3-timeline.json';
import {Composition,Still} from 'remotion';
import {E03Pilot} from './episodes/E03';
import timeline from '../content/E03/timeline.json';
import {AllReduceSample} from './episodes/AllReduce';
import allReduceTimeline from '../content/E02/allreduce-timeline.json';
import {AllReduceV2} from './episodes/AllReduceV2';
import allReduceV2Timeline from '../content/E02/allreduce-v2-timeline.json';
import {AllReduceV3} from './episodes/AllReduceV3';
import allReduceV3Timeline from '../content/E02/allreduce-v3-timeline.json';
import {AllReduceV4} from './episodes/AllReduceV4';
import allReduceV4Timeline from '../content/E02/allreduce-v4-timeline.json';
import {RingSample} from './episodes/RingSample';
import ringTimeline from '../content/E02/ring-v1-timeline.json';
import {RingSampleV2} from './episodes/RingSampleV2';
import ringV2Timeline from '../content/E02/ring-v2-timeline.json';
import {TreeSample} from './episodes/TreeSample';
import treeTimeline from '../content/E02/tree-v1-timeline.json';
import {RingSampleV3} from './episodes/RingSampleV3';
import ringV3Timeline from '../content/E02/ring-v3-timeline.json';
import {TreeSampleV2} from './episodes/TreeSampleV2';
import treeV2Timeline from '../content/E02/tree-v2-timeline.json';
import {DoubleTreeSample} from './episodes/DoubleTreeSample';
import doubleTreeTimeline from '../content/E02/double-tree-v1-timeline.json';

export const RemotionRoot = () => <>
  <Composition id="E02-H100-Connectivity-Cuda-v6" component={H100ConnectivityCudaV6} width={1920} height={1080} fps={30} durationInFrames={h100CudaVoiceOptimizedDuration}/>
  <Composition id="E02-H100-Connectivity-Cuda-v5" component={H100ConnectivityCudaV5} width={1920} height={1080} fps={30} durationInFrames={h100CudaTeachingDuration}/>
  <Composition id="E02-H100-Connectivity-Cuda-v4" component={H100ConnectivityCudaV4} width={1920} height={1080} fps={30} durationInFrames={h100ConnectivityCudaDuration}/>
  <Composition id="E02-H100-Connectivity-Cuda-v3" component={H100ConnectivityCudaV3} width={1920} height={1080} fps={30} durationInFrames={h100ConnectivityCudaDuration}/>
  <Composition id="E02-H100-Connectivity-Cuda-v2" component={H100ConnectivityCudaV2} width={1920} height={1080} fps={30} durationInFrames={h100ConnectivityCudaDuration}/>
  <Composition id="E02-H100-Connectivity-Cuda" component={H100ConnectivityCuda} width={1920} height={1080} fps={30} durationInFrames={h100ConnectivityCudaDuration}/>
  <Composition id="E02-H100-Connectivity-Hierarchy" component={H100ConnectivityHierarchy} width={1920} height={1080} fps={30} durationInFrames={h100ConnectivityHierarchyDuration}/>
  <Composition id="E02-H100-Connectivity" component={H100Connectivity} width={1920} height={1080} fps={30} durationInFrames={h100ConnectivityDuration}/>
  <Still id="E02-H100-OpeningOverview-v2" component={H100OpeningOverviewV2} width={1920} height={1080}/>
  <Still id="E02-H100-FourNodeOverview" component={H100FourNodeOverview} width={1920} height={1080}/>
  <Still id="E02-H100-OpeningOverview" component={H100OpeningOverview} width={1920} height={1080}/>
  <Composition id="E02-H100-OpeningSample-v2" component={H100OpeningSample} width={1920} height={1080} fps={30} durationInFrames={h100OpeningV2Frames} defaultProps={{revised:true}}/>
  <Composition id="E02-H100-OpeningSample" component={H100OpeningSample} width={1920} height={1080} fps={30} durationInFrames={h100OpeningFrames}/>
  <Composition id="E02-H100-YunxiLocal-v3-Opening" component={H100LessonYunxiV3} width={1920} height={1080} fps={30} durationInFrames={h100LessonYunxiV3Timeline.frames} defaultProps={{compactOpening:true}}/>
  <Composition id="E02-H100-YunxiLocal-v3" component={H100LessonYunxiV3} width={1920} height={1080} fps={30} durationInFrames={h100LessonYunxiV3Timeline.frames}/>
  <Composition id="E02-H100-YunxiLocal-v2" component={H100LessonYunxiV2} width={1920} height={1080} fps={30} durationInFrames={h100LessonYunxiV2Timeline.frames}/>
  <Composition id="E02-H100-YunxiLocal" component={H100LessonYunxiLocal} width={1920} height={1080} fps={30} durationInFrames={h100LessonYunxiLocalTimeline.frames}/>
  <Composition id="E02-H100-Local" component={H100LessonLocal} width={1920} height={1080} fps={30} durationInFrames={h100LessonLocalTimeline.frames}/>
  <Composition id="E02-H100-Lesson-v10" component={H100LessonV10} width={1920} height={1080} fps={30} durationInFrames={h100LessonV10Timeline.frames}/>
  <Composition id="E02-H100-Lesson-v9" component={H100LessonV9} width={1920} height={1080} fps={30} durationInFrames={h100LessonV9Timeline.frames}/>
  <Composition id="E02-H100-Lesson-v8" component={H100LessonV8} width={1920} height={1080} fps={30} durationInFrames={h100LessonV8Timeline.frames}/>
  <Composition id="E02-H100-Lesson-v7" component={H100LessonV7} width={1920} height={1080} fps={30} durationInFrames={h100LessonV7Timeline.frames}/>
  <Composition id="E02-H100-Lesson-v6" component={H100LessonV6} width={1920} height={1080} fps={30} durationInFrames={h100LessonV6Timeline.frames}/>
  <Composition id="E02-H100-Lesson-v5" component={H100LessonV5} width={1920} height={1080} fps={30} durationInFrames={h100LessonV5Timeline.frames}/>
  <Composition id="E02-H100-Lesson-v4" component={H100LessonV4} width={1920} height={1080} fps={30} durationInFrames={h100LessonV4Timeline.frames}/>
  <Composition id="E02-H100-Lesson-v3" component={H100LessonV3} width={1920} height={1080} fps={30} durationInFrames={h100LessonV3Timeline.frames}/>
  <Composition id="E02-H100-Lesson-v2" component={H100LessonV2} width={1920} height={1080} fps={30} durationInFrames={h100LessonV2Timeline.frames}/>
  <Composition id="E02-H100-Lesson-v1" component={H100Lesson} width={1920} height={1080} fps={30} durationInFrames={h100LessonTimeline.frames}/>
  <Still id="E02-H100-Overview-v7" component={H100OverviewV7} width={1920} height={1080}/>
  <Still id="E02-H100-Overview-v6" component={H100OverviewV6} width={1920} height={1080}/>
  <Still id="E02-H100-Overview-v5" component={H100OverviewV5} width={1920} height={1080}/>
  <Still id="E02-H100-Overview-v4" component={H100OverviewV4} width={1920} height={1080}/>
  <Still id="E02-H100-Overview-v3" component={H100OverviewV3} width={1920} height={1080}/>
  <Still id="E02-H100-Overview-v2" component={H100OverviewV2} width={1920} height={1080}/>
  <Still id="E02-H100-Overview" component={H100Overview} width={1920} height={1200}/>
  <Composition id="E02-GpuBasics-v1" component={GpuBasics} width={1920} height={1080} fps={30} durationInFrames={gpuBasicsTimeline.frames}/>
  <Composition id="E02-SendRecv-v1" component={SendRecv} width={1920} height={1080} fps={30} durationInFrames={sendRecvTimeline.frames}/>
  <Composition id="E02-RecursiveDoubling-v1" component={RecursiveDoubling} width={1920} height={1080} fps={30} durationInFrames={recursiveDoublingTimeline.frames}/>
  <Composition id="E02-Tree-v5" component={TreeTwoValues} width={1920} height={1080} fps={30} durationInFrames={treeTwoValueTimeline.frames+twoValueExtraFrames}/>
  <Composition id="E02-Ring-v6" component={RingTwoValues} width={1920} height={1080} fps={30} durationInFrames={ringTwoValueTimeline.frames+twoValueExtraFrames}/>
  <Composition id="E02-DoubleTree-v4" component={DoubleTreeTwoValues} width={1920} height={1080} fps={30} durationInFrames={DoubleTreeEvidenceTimeline.frames+twoValueExtraFrames}/>
  <Composition id="E02-Tree-v4" component={TreeCostUpgrade} width={1920} height={1080} fps={30} durationInFrames={TreeEvidenceTimeline.frames+costExtraFrames}/>
  <Composition id="E02-Ring-v5" component={RingCostUpgrade} width={1920} height={1080} fps={30} durationInFrames={RingEvidenceTimeline.frames+costExtraFrames}/>
  <Composition id="E02-DoubleTree-v3" component={DoubleTreeCostUpgrade} width={1920} height={1080} fps={30} durationInFrames={DoubleTreeEvidenceTimeline.frames+costExtraFrames}/>
  <Composition id="E02-DoubleTree-v2" component={DoubleTreeEvidence} width={1920} height={1080} fps={30} durationInFrames={DoubleTreeEvidenceTimeline.frames}/>
  <Composition id="E02-Ring-v4" component={RingEvidence} width={1920} height={1080} fps={30} durationInFrames={RingEvidenceTimeline.frames}/>
  <Composition id="E02-Tree-v3" component={TreeEvidence} width={1920} height={1080} fps={30} durationInFrames={TreeEvidenceTimeline.frames}/>
  <Composition id="E02-DoubleTree-v1" component={DoubleTreeSample}
    width={1920} height={1080} fps={30} durationInFrames={doubleTreeTimeline.frames}/>
  <Composition id="E02-Ring-v3" component={RingSampleV3}
    width={1920} height={1080} fps={30} durationInFrames={ringV3Timeline.frames}/>
  <Composition id="E02-Tree-v2" component={TreeSampleV2}
    width={1920} height={1080} fps={30} durationInFrames={treeV2Timeline.frames}/>
  <Composition id="E02-Tree-v1" component={TreeSample}
    width={1920} height={1080} fps={30} durationInFrames={treeTimeline.frames}/>
  <Composition id="E02-Ring-v2" component={RingSampleV2}
    width={1920} height={1080} fps={30} durationInFrames={ringV2Timeline.frames}/>
  <Composition id="E02-Ring-v1" component={RingSample}
    width={1920} height={1080} fps={30} durationInFrames={ringTimeline.frames}/>
  <Composition id="E02-AllReduce-v4" component={AllReduceV4}
    width={1920} height={1080} fps={30} durationInFrames={allReduceV4Timeline.frames}/>
  <Composition id="E02-AllReduce-v3" component={AllReduceV3}
    width={1920} height={1080} fps={30} durationInFrames={allReduceV3Timeline.frames}/>
  <Composition id="E03-P00" component={E03Pilot}
    width={1920} height={1080} fps={60} durationInFrames={timeline.frames}/>
  <Composition id="E02-AllReduce" component={AllReduceSample}
    width={1920} height={1080} fps={30} durationInFrames={allReduceTimeline.frames}/>
  <Composition id="E02-AllReduce-v2" component={AllReduceV2}
    width={1920} height={1080} fps={30} durationInFrames={allReduceV2Timeline.frames}/>
</>;
