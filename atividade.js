const MIN_LEN = 5;
const textInput = document.getElementById('textInput');
const pngInput = document.getElementById('pngInput');
const addBtn = document.getElementById('addBtn');
const clearBtn = document.getElementById('clearBtn');
const feedback = document.getElementById('feedback');
const list = document.getElementById('list');

function setFeedback(message, ok){
  feedback.textContent = message;
  feedback.className = 'feedback ' + (ok ? 'success' : 'error');
}
function clearFeedback(){ feedback.textContent=''; feedback.className='feedback'; }
function validateText(t){ return t && t.trim().length >= MIN_LEN; }

function createItemNode(text, imgSrc){
  const li = document.createElement('li');
  li.className = 'item';
  li.draggable = true;

  const drag = document.createElement('div'); 
  drag.className = 'drag-handle'; 
  drag.title = 'Arraste'; 
  drag.textContent = '↕';

  const thumb = document.createElement('div'); 
  thumb.className = 'thumb';
  if (imgSrc){ 
    const im = document.createElement('img'); 
    im.src = imgSrc; 
    im.alt = text; 
    thumb.appendChild(im); 
  } else { 
    thumb.textContent = text[0].toUpperCase(); 
  }

  const content = document.createElement('div'); 
  content.className = 'content';
  const t = document.createElement('div'); 
  t.className = 'text'; 
  t.textContent = text;
  const meta = document.createElement('div'); 
  meta.className = 'meta'; 
  meta.textContent = `Tamanho: ${text.length} caracteres`;
  content.append(t, meta);

  const actions = document.createElement('div'); 
  actions.className = 'actions';
  const editBtn = document.createElement('button'); 
  editBtn.className='edit'; 
  editBtn.textContent='Editar';
  const delBtn = document.createElement('button'); 
  delBtn.className='delete'; 
  delBtn.textContent='Excluir';
  const upBtn = document.createElement('button'); 
  upBtn.className='move'; 
  upBtn.textContent='↑';
  const downBtn = document.createElement('button'); 
  downBtn.className='move'; 
  downBtn.textContent='↓';
  actions.append(editBtn, delBtn, upBtn, downBtn);

  li.append(drag, thumb, content, actions);

  // Editar
  editBtn.addEventListener('click',()=>{
    if(li.dataset.editing==='true')return;
    li.dataset.editing='true';
    const input=document.createElement('input');
    input.className='edit-input';
    input.value=t.textContent;
    content.replaceChild(input,t);
    input.focus();
    const save=()=>{
      const val=input.value.trim();
      if(!validateText(val)){
        setFeedback(`Erro: mínimo ${MIN_LEN} caracteres`,false);
        input.focus();
        return;
      }
      t.textContent=val;
      content.replaceChild(t,input);
      meta.textContent=`Tamanho: ${val.length} caracteres`;
      delete li.dataset.editing;
      setFeedback('Editado com sucesso',true);
      setTimeout(clearFeedback,2000);
    };
    input.addEventListener('keydown',e=>{
      if(e.key==='Enter')save();
      if(e.key==='Escape'){content.replaceChild(t,input);delete li.dataset.editing;}
    });
    input.addEventListener('blur',save);
  });

  // Excluir
  delBtn.addEventListener('click',()=>{
    if(confirm('Excluir item?')){
      li.remove();
      setFeedback('Item excluído',true);
      setTimeout(clearFeedback,1500);
    }
  });

  // Mover
  upBtn.addEventListener('click',()=>{
    const prev=li.previousElementSibling;
    if(prev)list.insertBefore(li,prev);
  });
  downBtn.addEventListener('click',()=>{
    const next=li.nextElementSibling;
    if(next)list.insertBefore(next,li);
  });

  // Drag & drop
  li.addEventListener('dragstart',e=>{
    li.classList.add('dragging');
    e.dataTransfer.setData('text/plain','');
  });
  li.addEventListener('dragend',()=>li.classList.remove('dragging'));

  return li;
}

addBtn.addEventListener('click',async()=>{
  const text=textInput.value;
  if(!validateText(text)){
    setFeedback(`Erro: mínimo ${MIN_LEN} caracteres`,false);
    return;
  }
  let imgSrc=null;
  if(pngInput.files[0]){
    const file=pngInput.files[0];
    if(file.type!=='image/png'){
      setFeedback('Erro: selecione um PNG',false);
      return;
    }
    imgSrc=await readFileAsDataURL(file);
  }
  const node=createItemNode(text.trim(),imgSrc);
  list.appendChild(node);
  setFeedback('Item adicionado com sucesso',true);
  setTimeout(clearFeedback,1200);
  textInput.value='';
  pngInput.value='';
  textInput.focus();
});

clearBtn.addEventListener('click',()=>{
  textInput.value='';
  pngInput.value='';
  clearFeedback();
  textInput.focus();
});

list.addEventListener('dragover',e=>{
  e.preventDefault();
  const dragging=list.querySelector('.dragging');
  const after=getDragAfterElement(list,e.clientY);
  if(!dragging)return;
  if(after==null)list.appendChild(dragging);
  else list.insertBefore(dragging,after);
});

function getDragAfterElement(container,y){
  const els=[...container.querySelectorAll('.item:not(.dragging)')];
  return els.reduce((closest,child)=>{
    const box=child.getBoundingClientRect();
    const offset=y-box.top-box.height/2;
    if(offset<0&&offset>closest.offset)return{offset,element:child};
    else return closest;
  },{offset:Number.NEGATIVE_INFINITY}).element;
}

function readFileAsDataURL(file){
  return new Promise((res,rej)=>{
    const r=new FileReader();
    r.onload=e=>res(e.target.result);
    r.onerror=rej;
    r.readAsDataURL(file);
  });
}

textInput.addEventListener('keydown',e=>{
  if(e.key==='Enter')addBtn.click();
});

(function demo(){
  [{t:'Exemplo 1: tarefa',i:null},{t:'Outro item de teste',i:null}]
  .forEach(s=>list.appendChild(createItemNode(s.t,s.i)));
})();
