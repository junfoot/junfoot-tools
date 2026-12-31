const $=id=>document.getElementById(id),items=[...document.querySelectorAll('details')]
function filter(){let n=0;for(let el of items){el.hidden=!!(($('v').value&&el.dataset.v!==$('v').value)||!el.textContent.toLowerCase().includes($('q').value.trim().toLowerCase()));if(!el.hidden)n++}$('num').textContent=n+' 条'}
$('v').onchange=$('q').oninput=filter
$('reset').onclick=()=>{$('q').value=$('v').value='';items.forEach(el=>el.open=false);filter()}
filter();let el=$(location.hash.slice(1));if(el&&el.tagName==='DETAILS'){el.open=true;el.scrollIntoView()}
