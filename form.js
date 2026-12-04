export function initContactForm(){
 const form=document.querySelector('#contact-form');if(!form)return;
 const feedback=document.querySelector('#form-feedback');
 const fields=[...form.querySelectorAll('input,select,textarea')];
 const messageFor=field=>{if(field.validity.valueMissing)return 'Please complete this field.';if(field.type==='email'&&field.validity.typeMismatch)return 'Enter a valid email address.';if(field.validity.tooShort)return `Please enter at least ${field.minLength} characters.`;return '';};
 function validate(field){const message=messageFor(field);field.setAttribute('aria-invalid',String(Boolean(message)));return !message;}
 fields.forEach(field=>field.addEventListener('blur',()=>validate(field)));
 form.addEventListener('submit',event=>{event.preventDefault();let firstInvalid=null;for(const field of fields){if(!validate(field)&&!firstInvalid)firstInvalid=field;}if(firstInvalid){feedback.textContent=messageFor(firstInvalid);feedback.className='form-feedback error';firstInvalid.focus();return;}
 const data=new FormData(form);const subject=encodeURIComponent(`HireHub enquiry — ${data.get('interest')}`);const body=encodeURIComponent(`Name: ${data.get('name')}\nEmail: ${data.get('email')}\nInterested in: ${data.get('interest')}\n\n${data.get('message')}`);
 feedback.textContent='Your email draft is ready. Complete sending from your email app.';feedback.className='form-feedback success';window.location.href=`mailto:hr@hirehubllc.com?subject=${subject}&body=${body}`;
 });
}
