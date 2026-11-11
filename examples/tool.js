const resources = [
  { name:'网站视觉基础', category:'设计规范', status:'done', description:'整理颜色、字体、间距与圆角的共同语言。适合作为新页面的起点。' },
  { name:'交互模式整理', category:'参考资料', status:'active', description:'表单、筛选、反馈与弹窗的使用方式。关注完整状态与键盘操作。' },
  { name:'页面结构参考', category:'页面示例', status:'done', description:'文档、展示与工具三种布局示例。根据页面主要任务选择。' },
  { name:'组件状态清单', category:'开发资料', status:'pending', description:'记录组件的默认、聚焦、禁用、错误和空状态。' },
  { name:'小组使用说明', category:'接入指南', status:'active', description:'把 Skill 与资产复制到项目，并固定规范版本。' },
  { name:'可访问性检查', category:'参考资料', status:'done', description:'检查文字对比度、焦点、标签、减少动态效果与窄屏换行。' }
];
const search = document.getElementById('search');
const status = document.getElementById('status');
const labels = {done:['已完成','success'],active:['进行中','warning'],pending:['未开始','neutral']};
function render() {
  const query = search.value.trim().toLocaleLowerCase();
  const visible = resources.filter(item => `${item.name} ${item.category} ${item.description}`.toLocaleLowerCase().includes(query) && (status.value==='all'||item.status===status.value));
  const rows = visible.map(item => {
    const row = document.createElement('tr');
    const title = document.createElement('td'); title.className='resource-title'; title.textContent=item.name;
    const category = document.createElement('td'); category.textContent=item.category;
    const state = document.createElement('td'); const badge=document.createElement('span'); badge.className='badge '+labels[item.status][1]; badge.textContent=labels[item.status][0]; state.append(badge);
    const action = document.createElement('td'); const button=document.createElement('button'); button.className='btn ghost'; button.type='button'; button.textContent='查看'; button.setAttribute('aria-label','查看'+item.name); button.dataset.dialogOpen='resource-dialog';
    button.addEventListener('click',()=>{document.getElementById('resource-title').textContent=item.name;document.getElementById('resource-description').textContent=item.description;});
    action.append(button); row.append(title,category,state,action); return row;
  });
  document.getElementById('resource-rows').replaceChildren(...rows);
  document.getElementById('result-count').textContent=`共 ${visible.length} 条资料 / 全部 ${resources.length} 条`;
  document.getElementById('results').hidden=visible.length===0;
  document.getElementById('empty').hidden=visible.length!==0;
}
search.addEventListener('input',render); status.addEventListener('change',render);
document.getElementById('filters').addEventListener('submit',event=>event.preventDefault());
document.getElementById('filters').addEventListener('reset',()=>{ search.value='';status.value='all';render(); });
document.getElementById('empty-reset').addEventListener('click',()=>{document.getElementById('filters').reset();search.focus();});
render();
