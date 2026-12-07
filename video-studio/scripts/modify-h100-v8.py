from pathlib import Path

source = Path(__file__).resolve().parents[1] / 'src/episodes/H100LessonV8.tsx'
text = source.read_text(encoding='utf-8')

def change(old, new):
    global text
    if old not in text:
        raise ValueError(f'Expected source not found: {old[:120]}')
    text = text.replace(old, new, 1)

change("[['模型参数','模型学习的数字','模型参数',orange],['输入数据','当前训练样本','输入数据',teal],['激活','前向产生的中间值','前向计算',purple],['梯度','反向计算的结果','反向算出',blue],['优化器状态','更新参数时使用','优化器状态',orange]]", "[['模型参数','权重和偏置等可训练参数','模型参数',orange],['激活','前向计算产生的中间值','前向计算',purple],['梯度','反向传播算出的梯度','反向传播',blue],['输入数据','当前训练样本','输入数据',teal],['优化器状态','更新参数时使用','优化器状态',orange]]")
change('<text x="630" y="824" fontSize="19" fill={muted}>实际放置和分片方式由训练方案决定。</text>', '')
change("board:[['','供电电路',139,267,1135,55],['H100 SXM','SXM 与底板',137,762,330,59],['NVLink 和 PCIe','底板连接',470,762,806,59]],sm:", "board:[['','供电电路',139,267,1135,55],['SXM 模块','SXM 与底板',137,762,330,59],['NVLink','NVLink',1439,720,342,51],['PCIe','PCIe',1439,773,341,51]],hbm:[['','HBM 显存',165,337,165,405]],sm:")
change("s.id==='intro'?<Introduction f={f}/>:s.id==='hbm'?<Hbm f={f}/>", "s.id==='hbm'?(f<s.from+Math.round((s.captions.find(c=>c.text.includes('训练时'))?.startMs??0)*fps/1000)?<Overview f={f} id=\"hbm\"/>:<Hbm f={f}/>)")

# Remove the no-longer-used intro animation entirely, including its data labels.
start = text.index('function Introduction(')
end = text.index('function DataFlow(', start)
text = text[:start] + text[end:]
source.write_text(text, encoding='utf-8')
