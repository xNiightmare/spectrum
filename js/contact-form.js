(() => {
 'use strict';
 const form=document.querySelector('[data-contact-form]');
 if(form){
  form.noValidate=true;
  const status=form.querySelector('.form-status'),button=form.querySelector('button[type=submit]');
  const fieldMessage=field=>{if(field.validity.valueMissing)return field.type==='checkbox'?'Debe aceptar el aviso de privacidad.':'Complete este campo.';if(field.validity.typeMismatch)return 'Escriba una dirección de correo válida.';if(field.validity.tooLong)return 'El texto supera la longitud permitida.';return field.validity.valid?'':'Revise el valor de este campo.';};
  const validate=field=>{const message=fieldMessage(field);field.setAttribute('aria-invalid',String(!!message));const error=document.getElementById(field.id+'-error');if(error)error.textContent=message;return !message;};
  form.querySelectorAll('input:not([type=hidden]),textarea,select').forEach(field=>field.addEventListener('blur',()=>validate(field)));
  form.addEventListener('submit',event=>{
   if(form.dataset.sending){event.preventDefault();return;}
   status.textContent='Validando su consulta…';
   const fields=[...form.querySelectorAll('input:not([type=hidden]),textarea,select')].filter(x=>x.name!=='company_website');
   fields.forEach(field=>{if(field.type!=='checkbox')field.value=field.value.trim();});
   const invalid=fields.filter(field=>!validate(field));
   if(invalid.length){event.preventDefault();status.textContent='Revise los campos indicados antes de enviar.';invalid[0].focus();return;}
   form.dataset.sending='true';form.setAttribute('aria-busy','true');button.disabled=true;status.textContent='Enviando su consulta…';
  });
  addEventListener('pageshow',()=>{delete form.dataset.sending;form.removeAttribute('aria-busy');button.disabled=false;status.textContent='';});
 }
 document.querySelector('.form-alert')?.focus();
 const resize=()=>{if(parent!==window)parent.postMessage({type:'spectrum-form-height',height:Math.ceil(document.body.getBoundingClientRect().height)},location.origin);};
 if(parent!==window){document.body.classList.add('embedded-form');new ResizeObserver(resize).observe(document.body);resize();}
})();
