<template>
  <div class="app-container analysis-page">
    <div class="analysis-header">
      <div>
        <span class="analysis-eyebrow">评分数据 · 可视化</span>
        <h1>评分分析</h1>
        <p>评分数据可视化区域</p>
      </div>
    </div>

    <section class="analysis-stage">
      <el-empty description="暂无分析内容" :image-size="96" />
    </section>
  </div>
</template>

<style lang="scss" scoped>
.analysis-page {
  min-height: 100%;
  background: #f5f7f8;
}

.analysis-header {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  margin-bottom: 16px;
}

.analysis-eyebrow {
  display: block;
  margin-bottom: 8px;
  color: #a4763f;
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 1.4px;
}

.analysis-header h1 {
  margin: 0;
  color: #2e3e47;
  font-size: 24px;
  font-weight: 700;
}

.analysis-header p {
  margin: 8px 0 0;
  color: #78858d;
  font-size: 13px;
}

.analysis-stage {
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: calc(100vh - 190px);
  border: 1px solid #e4eaee;
  border-radius: 8px;
  background:
    linear-gradient(180deg, rgba(66, 111, 143, 0.025), transparent 45%),
    #fff;
}
</style>
