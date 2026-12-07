"""Build and check animation data only. No ML imports, model or process group."""
import csv
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
OUT = ROOT / 'video-studio/content/E03'
SHA = '55ac7082517c3878ae653c07c09c534b8aed49f6'
BASE = f'https://github.com/NVIDIA/Megatron-LM/blob/{SHA}/'


def save(name, value):
    (OUT / name).write_text(json.dumps(value, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')


def validate(config, events):
    ranks = config['ranks']
    assert [r['rank'] for r in ranks] == list(range(32)), 'rank coverage'
    samples = [s for r in ranks for s in r['samples']]
    assert sorted(samples) == list(range(64)), 'sample duplication or omission'
    for r in ranks:
        assert r['rank'] == r['server'] * 8 + r['gpu'], 'physical mapping'
        assert len(r['samples']) == 2, 'microbatch size'
    seen = set()
    by_id = {}
    for e in events:
        assert e['id'] not in seen, 'duplicate event'
        assert set(e['depends_on']) <= seen, 'dependency missing or out of order'
        assert set(e['ranks']) <= set(range(32)), 'unknown participant'
        seen.add(e['id'])
        by_id[e['id']] = e
    sync = by_id['sync']
    assert sync['ranks'] == list(range(32)), 'collective participants'
    assert set(sync['depends_on']) == {f'b{r}' for r in range(32)}, 'missing gradient contribution'
    assert sync['reduction'] == 'SUM' and sync['scale'] == '1/32', 'normalization'
    for r in range(32):
        for target, source in [(f'f{r}', f'load{r}'), (f'l{r}', f'f{r}'), (f'b{r}', f'l{r}')]:
            assert source in by_id[target]['depends_on'], 'local F/B chain'
        assert 'clear' in by_id[f'f{r}']['depends_on'], 'stale gradient buffer'
        assert by_id[f'u{r}']['depends_on'] == ['sync'], 'early update'
        assert by_id[f'u{r}']['parameter_version'] == 't+1', 'update version'
    assert set(by_id['done']['depends_on']) == {f'u{r}' for r in range(32)}, 'step completion'


def main():
    OUT.mkdir(parents=True, exist_ok=True)
    config = dict(scope='animation_only', servers=4, gpus_per_server=8, dp=32,
                  tp=1, pp=1, cp=1, global_batch=64, microbatch=2, accumulation=1,
                  valid_tokens_per_sequence=16, model_layers=16,
                  optimizer='abstract identical Update(theta, state, gradient)',
                  distributed_optimizer=False, overlap_in_pilot=False,
                  ranks=[dict(rank=r, server=r // 8, gpu=r % 8, samples=[2*r, 2*r+1]) for r in range(32)])
    scenes = [
        ('S01', 12, '四机八卡', '四个机框，每框八卡；始终保持 S0–S3 的固定位置。', '32 GPU · 1 optimizer step', ['C01']),
        ('S02', 16, '模型复制，数据划分', '32 卡均显示完整模型标识 θ_t；64 张数据卡成对进入，每卡样本 ID 可查。', '64 = 32 × 2 × 1', ['C01', 'C02']),
        ('S03', 15, '前向', '保留四机小地图；放大 rank 0，先清梯度，再将数据穿过 16 层折叠模型，留下激活标记。', '输入 → 模型各层 → logits', ['C03']),
        ('S04', 13, '局部损失', '预测与移位目标并排；展示 2×16 有效位置，输出局部平均 loss；θ_t 不变。', 'L_r = 本卡 32 个位置的平均损失', ['C02', 'C03']),
        ('S05', 19, '反向求导', '从 loss 导数开始反向；dX 回前层，dW 存对应层旁；缩回全景显示 32 份局部梯度。', 'dX：向前层传递 · dW：参数梯度', ['C03']),
        ('S06', 19, '梯度同步', '用虚线框圈定全部 rank 表示一个 DP 组；汇总关系以逻辑图叠层表示，不指定中心 GPU。', 'g = (g₀ + … + g₃₁) / 32', ['C02', 'C04']),
        ('S07', 16, '一致更新', '同步完成后各卡更新参数与状态；参数版本逐卡从 t 切到 t+1，完成标记等待全部更新。', '相同参数 + 状态 + 梯度 + 规则 → 相同新参数', ['C05']),
        ('S08', 12, '完整 step 与下一步', '回放流程条，在 update 后点亮完成；下一步边界显示待清梯度，旁注后续介绍重叠。', '前向 → loss → 反向 → 同步 → 更新', ['C03', 'C05']),
    ]
    cursor = 0
    storyboard = []
    for sid, seconds, title, visual, label, evidence in scenes:
        storyboard.append(dict(id=sid, draft_start=cursor, draft_duration=seconds,
                               title=title, visual=visual, label=label, evidence=evidence,
                               timing_status='retime_after_tts', inset='persistent 4x8 topology',
                               subtitle_rule='bottom safe area; never overlap diagram labels'))
        cursor += seconds
    events = []

    def event(eid, kind, ranks, deps, scene, **extra):
        events.append(dict(id=eid, kind=kind, ranks=ranks, depends_on=deps,
                           scene=scene, step=0, parameter_version='t', **extra))

    event('clear', 'clear_gradients', list(range(32)), [], 'S03')
    for r in range(32):
        event(f'load{r}', 'load', [r], [], 'S02', samples=[2*r, 2*r+1])
        event(f'f{r}', 'forward', [r], ['clear', f'load{r}'], 'S03', microbatch=0,
              output='logits', saved='layer activations', layers=16)
        event(f'l{r}', 'loss', [r], [f'f{r}'], 'S04', valid_positions=32, normalization='mean')
        event(f'b{r}', 'backward', [r], [f'l{r}'], 'S05', output=f'g{r}',
              layer_order='15..0', includes=['dW', 'dX'])
    event('sync', 'all_reduce', list(range(32)), [f'b{r}' for r in range(32)], 'S06',
          group='dp_all', reduction='SUM', scale='1/32', output='same g on every rank',
          caveat='semantic scaling; source may scale before collective')
    for r in range(32):
        event(f'u{r}', 'optimizer_update', [r], ['sync'], 'S07', updates=['parameters', 'optimizer_state'])
        events[-1]['parameter_version'] = 't+1'
    event('done', 'step_complete', list(range(32)), [f'u{r}' for r in range(32)], 'S08')
    events[-1]['parameter_version'] = 't+1'
    validate(config, events)
    negative_checks = []
    for label, mutate in [
        ('missing_rank_gradient', lambda es: next(e for e in es if e['id'] == 'sync')['depends_on'].pop()),
        ('update_before_sync', lambda es: next(e for e in es if e['id'] == 'u0').update(depends_on=['b0'])),
    ]:
        broken = json.loads(json.dumps(events))
        mutate(broken)
        try:
            validate(config, broken)
        except AssertionError:
            negative_checks.append(dict(case=label, rejected=True))
        else:
            raise AssertionError(f'validator failed to reject {label}')
    save('config.json', config)
    save('storyboard.json', dict(status='draft_not_rendered', target_seconds=cursor, scenes=storyboard))
    save('events.json', dict(schema='E03-pilot-conceptual-v1', scope='not a runtime trace', events=events))
    save('static-check.json', dict(status='passed', training_executed=False, ranks=32, samples=64,
                                 events=len(events), checks=['rank/sample coverage', 'dependency order',
                                 'complete gradient contributions', 'update after sync', 'step boundary'],
                                 negative_checks=negative_checks,
                                 not_checked=['full tensor shapes', 'layer-level differentiation',
                                              'runtime equivalence', 'rendered frames', 'audio']))
    rows = [
        ('C01', '完整副本处理不同数据，初始参数一致', 'P02', 'PDF p2 introduction; section 2.2', '', 'S01,S02', 'verified', '优化器状态相同为本示例显式假设'),
        ('C02', '等量有效 token 时局部均值梯度可等权平均', 'derivation', 'L=sum(L_r)/32; linearity of differentiation', '', 'S02,S04,S06', 'verified', '不等 token 数需加权；不是实测'),
        ('C03', '前向与反向之后完成梯度同步，再进行更新', 'P02+Megatron', 'P02 section 2.1; forward_backward_no_pipelining', BASE+'megatron/core/pipeline_parallel/schedules.py#L650', 'S03,S04,S05,S08', 'verified', '样片分阶段播放，未展开分桶重叠'),
        ('C04', '普通 DP 路径可用 All-Reduce，缩放与 SUM/AVG 配套', 'Megatron', 'start_grad_sync', BASE+'megatron/core/distributed/param_and_grad_buffer.py#L388', 'S06', 'verified', 'use_distributed_optimizer=false；后置除法为数学示意'),
        ('C05', '清梯度在 step 开始，前后向之后调用 optimizer.step', 'Megatron', 'train_step', BASE+'megatron/training/training.py#L1603', 'S07,S08', 'verified', '假定更新成功；不展开溢出跳步'),
    ]
    with (OUT/'evidence.csv').open('w', encoding='utf-8-sig', newline='') as f:
        writer = csv.writer(f)
        writer.writerow(['claim_id','claim','source','locator','code_url','scenes','status','caveat'])
        writer.writerows(rows)
    print(f'Animation data checked: 32 ranks, 64 samples, {len(events)} events; 2 invalid cases rejected. No training executed.')


if __name__ == '__main__':
    main()
